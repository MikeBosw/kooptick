import gql from 'graphql-tag'
import { StreemResult, StreemSubscriber } from './streem'
import { Hoom, HoomError } from './hoom'
import { AsyncResult, Result } from '../lib/result'
import { Realty } from './realtor'
import { UserInfo } from './auth'
import { InvoiceClient } from '../entity/accounting/InvoiceClient'
import {
  ManagementFeeFormula,
  ManagementFeeFormulaFromHoom,
  ManagementFeeFormulaFromStreem,
  ManagementFeeFormulaStub
} from '../entity/preference/ManagementFeeFormula'
import { Booking } from '../entity/realty/Booking'

const GET_INVOICES = gql`
  subscription($userId: uuid!) {
    invoices_invoice(where: { user_id: { _eq: $userId } }) {
      id
      name
      user_id
      created
      direction
      invoices_invoiceclient {
        id
        address
        email
        first_name
        last_name
        phone_number
        user_id
        invoice_direction
        invoices_invoiceclient_realties {
          realties_realty {
            id
            address
            name
          }
        }
        preferences_managementfeeformula {
          id
          percentage
          user_id
        }
      }
      invoices_invoice_bookings {
        bookings_booking {
          id
          realty_id
          start_at
          end_at
          revenue
          cleaning_fee
        }
      }
      invoices_customlineitems {
        cents
        id
        name
        timestamp
        invoice_id
      }
    }
  }
`

const GET_INVOICE_CLIENTS = gql`
  subscription($userId: uuid!) {
    invoices_invoiceclient(where: { user_id: { _eq: $userId } }) {
      address
      email
      first_name
      id
      last_name
      phone_number
      user_id
      invoice_direction
      invoices_invoiceclient_realties {
        realties_realty {
          address
          id
          name
        }
      }
      preferences_managementfeeformula {
        id
        percentage
        user_id
      }
    }
  }
`

export const filterInvoicesByRealty = (invoices: ReadonlyArray<Invoice>, realty: Realty) => {
  return invoices.filter(i => {
    return !!i.bookings.find(b => {
      return b.bookings_booking.realty_id === realty.id
    })
  })
}

export const filterInvoicesByClient = (invoices: ReadonlyArray<Invoice>, client: InvoiceClient) => {
  return invoices.filter(i => i.client.id === client.id)
}

export const toNormalClient = (client: InvoiceClientFromStreem): InvoiceClient => {
  return {
    id: client.id,
    firstName: client.first_name,
    lastName: client.last_name,
    address: client.address,
    email: client.email,
    phoneNumber: client.phone_number,
    userId: client.user_id,
    managementFeeFormula:
      (client.preferences_managementfeeformula && {
        id: client.preferences_managementfeeformula.id,
        userId: client.preferences_managementfeeformula.user_id,
        percentage: client.preferences_managementfeeformula.percentage
      }) ||
      undefined,
    invoiceDirection: client.invoice_direction
  }
}

interface InvoiceBookingStub {
  bookings_booking: {
    id: string
    realty_id: string
    start_at: string
    end_at: string
    revenue: number
    cleaning_fee: number
  }
}

interface InvoiceBase {
  readonly name: string
  readonly direction?: 'payout' | 'charge'
}

export interface InvoiceStub extends InvoiceBase {
  readonly user: UserInfo
  readonly client: InvoiceClient
  readonly bookings: ReadonlyArray<Booking>
}

interface CustomLineItemFromStreem {
  readonly id: string
  readonly cents: number
  readonly name: string
  readonly timestamp: string
  readonly invoice_id: string
}

interface CustomLineItemFromHoom {
  readonly id: string
  readonly cents: number
  readonly name: string
  readonly timestamp: string
  readonly invoice: string
}

export interface CustomLineItemStub {
  readonly cents: number
  readonly name: string
  readonly timestamp: string
  readonly invoiceId: string
}

export interface CustomLineItem extends CustomLineItemStub {
  readonly id: string
}

export interface InvoiceClientBase {
  readonly address: string
  readonly email: string
  readonly first_name: string
  readonly last_name: string
  readonly phone_number: string
  readonly user_id: string
  readonly invoice_direction: 'payout' | 'charge'
}

export interface InvoiceClientStub extends InvoiceClientBase {
  readonly realties: ReadonlyArray<Realty>
  readonly management_fee_formula?: string
}

// we need to map this to InvoiceClient and not expose it. someday.
export interface InvoiceClientFromStreem extends InvoiceClientBase {
  readonly id: string
  readonly invoices_invoiceclient_realties: ReadonlyArray<{
    readonly realties_realty: {
      readonly address: string
      readonly id: string
      readonly name: string
    }
  }>
  readonly preferences_managementfeeformula: ManagementFeeFormulaFromStreem | null
}

// TODO: I should have mapped the Hoom and Streem types to a single shared object type. It's
//   causing issues with certain page loads because Hoom creates precede Streem updates.
export interface Invoice extends InvoiceBase {
  readonly id: string
  readonly client: InvoiceClientFromStreem
  readonly bookings: ReadonlyArray<InvoiceBookingStub>
  readonly customLineItems: ReadonlyArray<CustomLineItem>
  readonly userId: string
  readonly created: string
}

export interface InvoiceFromStreem extends InvoiceBase {
  readonly id: string
  readonly invoices_invoiceclient: InvoiceClientFromStreem
  readonly invoices_invoice_bookings: ReadonlyArray<InvoiceBookingStub>
  readonly invoices_customlineitems: ReadonlyArray<CustomLineItemFromStreem>
  readonly user_id: string
  readonly created: string
}

type InvoiceData = { invoices_invoice: InvoiceFromStreem[] }

type InvoiceClientData = { invoices_invoiceclient: InvoiceClientFromStreem[] }

class InvoiceSubscriber implements StreemSubscriber<InvoiceData> {
  private readonly onInvoices: (invoices: Invoice[]) => {}

  constructor(onInvoices: (invoices: Invoice[]) => {}) {
    this.onInvoices = onInvoices
  }

  getQuery(userId: string) {
    return { query: GET_INVOICES, variables: { userId } }
  }

  onDisconnect() {
    this.onInvoices([])
  }

  onUpdate(result: StreemResult<InvoiceData>) {
    if (!result.data) {
      return
    }
    const invoicesFromStreem = result.data.invoices_invoice
    const invoices: Invoice[] = invoicesFromStreem.map(invoice => {
      const feeFormula = invoice.invoices_invoiceclient.preferences_managementfeeformula
      return {
        id: invoice.id,
        userId: invoice.user_id,
        name: invoice.name,
        client: invoice.invoices_invoiceclient,
        bookings: invoice.invoices_invoice_bookings,
        customLineItems: invoice.invoices_customlineitems.map(item => {
          // eslint-disable-next-line @typescript-eslint/camelcase
          const { invoice_id, ...theRest } = item
          return {
            // eslint-disable-next-line @typescript-eslint/camelcase
            invoiceId: invoice_id,
            ...theRest
          }
        }),
        created: invoice.created,
        managementFeeFormula:
          (feeFormula && {
            userId: feeFormula.user_id,
            id: feeFormula.id,
            percentage: feeFormula.percentage
          }) ||
          undefined,
        direction: invoice.direction
      }
    })
    this.onInvoices(invoices)
  }

  getUniqueName(): string {
    return 'invoices'
  }
}

class InvoiceClientSubscriber implements StreemSubscriber<InvoiceClientData> {
  private readonly onInvoiceClients: (invoiceClients: InvoiceClientFromStreem[]) => {}

  constructor(onInvoiceClients: (invoiceClients: InvoiceClientFromStreem[]) => {}) {
    this.onInvoiceClients = onInvoiceClients
  }

  getQuery(userId: string) {
    return { query: GET_INVOICE_CLIENTS, variables: { userId } }
  }

  onDisconnect() {
    this.onInvoiceClients([])
  }

  onUpdate(result: StreemResult<InvoiceClientData>) {
    if (!result.data) {
      return
    }
    this.onInvoiceClients(result.data.invoices_invoiceclient)
  }

  getUniqueName(): string {
    return 'invoiceClients'
  }
}

export class Accountant {
  private readonly hoom: Hoom
  private readonly invoiceSubscriber: InvoiceSubscriber
  private readonly invoiceClientSubscriber: InvoiceClientSubscriber

  constructor(
    hoom: Hoom,
    onInvoices: (invoices: Invoice[]) => {},
    onInvoiceClients: (invoiceClients: InvoiceClientFromStreem[]) => {}
  ) {
    this.hoom = hoom
    this.invoiceSubscriber = new InvoiceSubscriber(onInvoices)
    this.invoiceClientSubscriber = new InvoiceClientSubscriber(onInvoiceClients)
  }

  getSubscribers(): ReadonlyArray<StreemSubscriber<any>> {
    return [this.invoiceSubscriber, this.invoiceClientSubscriber]
  }

  async createInvoiceClient(client: InvoiceClientStub): AsyncResult<any, HoomError> {
    const { user_id: user, realties: realtiesAsObjects, ...theRest } = client
    const realties = realtiesAsObjects.map(r => r.id)
    const result: Result<any, HoomError> = await this.hoom.httpPost('clients', {
      user,
      realties,
      ...theRest
    })
    console.log('result of invoice client creation call:', result)
    return result
  }

  async deleteInvoiceClient(client: InvoiceClient): AsyncResult<any, HoomError> {
    const result: Result<any, HoomError> = await this.hoom.httpDelete(`clients/${client.id}/`)
    console.log('result of invoice client deletion call:', result)
    return result
  }

  async createInvoice(invoice: InvoiceStub): AsyncResult<Invoice, HoomError> {
    const { bookings, user, client, ...theRest } = invoice
    const request = {
      bookings: bookings.map(b => b.id),
      user: user.id,
      client: client.id,
      ...theRest
    }
    const result: Result<Invoice, HoomError> = await this.hoom.httpPost('invoices', request)
    console.log('result of invoice creation call:', result)
    return result
  }

  async createCustomLineItem(item: CustomLineItemStub): AsyncResult<CustomLineItem, HoomError> {
    const { invoiceId, ...theRest } = item
    const request = {
      invoice: invoiceId,
      ...theRest
    }
    const result: Result<CustomLineItemFromHoom, HoomError> = await this.hoom.httpPost(
      'lineitems',
      request
    )
    console.log('result of line item creation call:', result)
    return result.map(item => {
      const { invoice, ...other } = item
      return { invoiceId: invoice, ...other }
    })
  }

  async createManagementFeeFormula(
    formula: ManagementFeeFormulaStub
  ): AsyncResult<ManagementFeeFormula, HoomError> {
    const { userId: user, ...theRest } = formula
    const request = { user, ...theRest }
    const result: Result<ManagementFeeFormulaFromHoom, HoomError> = await this.hoom.httpPost(
      `preferences/fees/`,
      request
    )
    console.log('result of management fee formula creation call:', result)
    return result.map(item => {
      const { user: userId, id, percentage } = item
      return { userId, id, percentage: Number(percentage) }
    })
  }

  async updateManagementFeeFormula(
    formula: ManagementFeeFormula
  ): AsyncResult<ManagementFeeFormula, HoomError> {
    const { userId: user, ...theRest } = formula
    const request = { user, ...theRest }
    const result: Result<ManagementFeeFormulaFromHoom, HoomError> = await this.hoom.httpPatch(
      `preferences/fees/${formula.id}/`,
      request
    )
    console.log('result of management fee formula update call:', result)
    return result.map(item => {
      const { user: userId, id, percentage } = item
      return { userId, id, percentage: Number(percentage) }
    })
  }

  async updateInvoiceClient(
    client: InvoiceClient,
    realties: ReadonlyArray<Realty>
  ): AsyncResult<InvoiceClient, HoomError> {
    /* eslint-disable @typescript-eslint/camelcase */
    const {
      userId: user,
      firstName: first_name,
      lastName: last_name,
      phoneNumber: phone_number,
      managementFeeFormula,
      invoiceDirection,
      ...theRest
    } = client
    /* eslint-disable @typescript-eslint/camelcase */
    const request = {
      user,
      first_name,
      last_name,
      phone_number,
      management_fee_formula: managementFeeFormula?.id,
      invoice_direction: invoiceDirection,
      realties: realties.map(r => r.id),
      ...theRest
    }
    const result: Result<any, HoomError> = await this.hoom.httpPatch(
      `clients/${client.id}/`,
      request
    )
    console.log('result of invoice client update call:', result)
    return result
  }

  async updateInvoice(invoice: Invoice): AsyncResult<Invoice, HoomError> {
    const {
      bookings: bookingsIgnored,
      userId: user,
      client: clientIgnored,
      customLineItems: _,
      ...theRest
    } = invoice
    const request = {
      bookings: invoice.bookings.map(b => b.bookings_booking.id),
      user,
      client: invoice.client.id,
      ...theRest
    }
    const result: Result<Invoice, HoomError> = await this.hoom.httpPatch(
      `invoices/${invoice.id}/`,
      request
    )
    console.log('result of invoice update call:', result)
    return result
  }
}
