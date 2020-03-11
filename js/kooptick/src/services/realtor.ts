import gql from 'graphql-tag'
import { ModifiableSubscriber, StreemResult, StreemSubscriber } from './streem'
import { Hoom, HoomError } from './hoom'
import { AsyncResult, Result } from '../lib/result'
import { InvoiceClient } from '../entity/accounting/InvoiceClient'
import {
  ManagementFeeFormula,
  ManagementFeeFormulaFromStreem
} from '../entity/preference/ManagementFeeFormula'
import { Booking } from '../entity/realty/Booking'

const GET_BOOKINGS_BY_REALTY = gql`
  subscription Bookings($realtyId: uuid!) {
    bookings_booking(where: { realty_id: { _eq: $realtyId } }) {
      revenue
      realty_id
      id
      start_at
      end_at
      cleaning_fee
      import_blob_hostfully
    }
  }
`

const GET_BOOKINGS_BY_CLIENT = gql`
  subscription Bookings($clientId: uuid!) {
    bookings_booking(
      where: {
        realties_realty: {
          invoices_invoiceclient_realties: { invoiceclient_id: { _eq: $clientId } }
        }
      }
    ) {
      revenue
      realty_id
      id
      start_at
      end_at
      cleaning_fee
      import_blob_hostfully
    }
  }
`

const GET_REALTIES = gql`
  subscription($userId: uuid!) {
    realties_realty(where: { user_id: { _eq: $userId } }) {
      address
      id
      name
      last_booking_import
      invoices_invoiceclient_realties {
        invoices_invoiceclient {
          id
          first_name
          email
          address
          last_name
          phone_number
          user_id
          invoice_direction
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

const toNormalBooking = (booking: BookingFromStreem): Booking => {
  const toPrettyStatus = (status: string) => {
    const result = status.replace('_', ' ').toLowerCase()
    if (result.startsWith('cancel')) {
      return 'cancelled'
    }
    return result
  }

  return {
    id: booking.id,
    realtyId: booking.realty_id,
    startAt: booking.start_at,
    endAt: booking.end_at,
    revenue: booking.revenue,
    cleaningFee: booking.cleaning_fee,
    status: toPrettyStatus(booking.import_blob_hostfully?.lead.status || 'unknown')
  }
}

interface RealtyFromStreem {
  readonly id: string
  readonly address: string
  readonly name: string
  readonly last_booking_import?: string
  readonly invoices_invoiceclient_realties: {
    invoices_invoiceclient: {
      readonly id: string
      readonly first_name: string
      readonly email: string
      readonly address: string
      readonly last_name: string
      readonly phone_number: string
      readonly user_id: string
      readonly invoice_direction: 'payout' | 'charge'
    }
  }[]
  readonly preferences_managementfeeformula: ManagementFeeFormulaFromStreem | null
}

export interface RealtyStub {
  readonly address: string
  readonly name: string
  readonly last_booking_import?: string
}

export interface Realty extends RealtyStub {
  readonly id: string
  readonly client?: InvoiceClient
  readonly managementFeeFormula?: ManagementFeeFormula
}

export interface BookingFromStreem {
  readonly id: string
  readonly realty_id: string
  readonly start_at: string
  readonly end_at: string
  readonly revenue: number
  readonly cleaning_fee: number
  readonly import_blob_hostfully?: {
    readonly lead: {
      readonly status: string
    }
  }
}

type RealtiesData = { realties_realty: RealtyFromStreem[] }

class RealtiesSubscriber implements StreemSubscriber<RealtiesData> {
  private readonly onRealties: (realties: Realty[]) => {}

  constructor(onRealties: (realties: Realty[]) => {}) {
    this.onRealties = onRealties
  }

  getQuery(userId: string) {
    return { query: GET_REALTIES, variables: { userId } }
  }

  onDisconnect() {
    this.onRealties([])
  }

  onUpdate(result: StreemResult<RealtiesData>) {
    if (!result.data) {
      return
    }
    const realties: Realty[] = result.data.realties_realty.map(r => {
      /* eslint-disable @typescript-eslint/camelcase */
      return {
        id: r.id,
        address: r.address,
        name: r.name,
        last_booking_import: r.last_booking_import,
        client: r.invoices_invoiceclient_realties
          .map(c => c.invoices_invoiceclient)
          .map(c => {
            return {
              id: c.id,
              firstName: c.first_name,
              lastName: c.last_name,
              address: c.address,
              email: c.email,
              phoneNumber: c.phone_number,
              userId: c.user_id,
              invoiceDirection: c.invoice_direction
            }
          })
          .find(() => true),
        managementFeeFormula:
          (!!r.preferences_managementfeeformula && {
            id: r.preferences_managementfeeformula.id,
            userId: r.preferences_managementfeeformula.user_id,
            percentage: r.preferences_managementfeeformula.percentage
          }) ||
          undefined
      }
    })
    this.onRealties(realties)
  }

  getUniqueName(): string {
    return 'realties'
  }
}

type BookingsData = { bookings_booking: ReadonlyArray<BookingFromStreem> }

class RealtyId {
  readonly realtyId: string
  constructor(realtyId: string) {
    this.realtyId = realtyId
  }
}

class ClientId {
  readonly clientId: string
  constructor(clientId: string) {
    this.clientId = clientId
  }
}

class BookingsSubscriber extends ModifiableSubscriber<BookingsData> {
  private entityId?: RealtyId | ClientId
  private readonly onBookings: (bookings: ReadonlyArray<Booking>) => void

  constructor(onBookings: (bookings: ReadonlyArray<Booking>) => void) {
    super()
    this.onBookings = onBookings
  }

  clearEntityId() {
    this.entityId = undefined
    this.triggerChange()
    this.onBookings([])
  }

  setRealtyId(realtyId: string) {
    this.entityId = new RealtyId(realtyId)
    this.triggerChange()
  }

  setClientId(clientId: string) {
    this.entityId = new ClientId(clientId)
    this.triggerChange()
  }

  getQuery(_: string): { query: any; variables: any } | undefined {
    if (!this.entityId) {
      return undefined
    }
    if (this.entityId instanceof RealtyId) {
      return { query: GET_BOOKINGS_BY_REALTY, variables: { realtyId: this.entityId.realtyId } }
    } else {
      return { query: GET_BOOKINGS_BY_CLIENT, variables: { clientId: this.entityId.clientId } }
    }
  }

  onDisconnect() {
    this.onBookings([])
  }

  onUpdate(result: StreemResult<BookingsData>) {
    if (!result.data) {
      return
    }
    this.onBookings(result.data.bookings_booking.map(toNormalBooking))
  }

  getUniqueName(): string {
    return 'bookings'
  }
}

export class Realtor {
  private readonly hoom: Hoom
  private readonly subscribers: [StreemSubscriber<RealtiesData>, BookingsSubscriber]

  constructor(
    hoom: Hoom,
    onRealties: (realties: Realty[]) => {},
    onBookings: (bookings: ReadonlyArray<Booking>) => void
  ) {
    this.hoom = hoom
    this.subscribers = [new RealtiesSubscriber(onRealties), new BookingsSubscriber(onBookings)]
  }

  getSubscribers(): ReadonlyArray<StreemSubscriber<any>> {
    return this.subscribers
  }

  async updateManagementFeeFormula(realty: Realty, userId: string): AsyncResult<Realty, HoomError> {
    const request = {
      realty: realty.id,
      user: userId,
      management_fee_formula: realty.managementFeeFormula?.id || null
    }
    const result: Result<Realty, HoomError> = await this.hoom.httpPatch(
      `realties/${realty.id}/`,
      request
    )
    console.log('result of updating management fee formula for', realty, 'was:', result)
    return result
  }

  async create(realties: RealtyStub[], userId: string): AsyncResult<Array<Realty>, HoomError> {
    const realtiesWithUser = realties.map((stub: RealtyStub) => ({
      name: stub.name,
      address: stub.address,
      user: userId
    }))
    const result: Result<Array<RealtyStub & { url: string }>, HoomError> = await this.hoom.httpPost(
      'realties',
      realtiesWithUser
    )
    const idFromUrl = (url: string) =>
      url.substring(url.substring(0, url.length - 1).lastIndexOf('/'), url.length - 1)
    return result.map(realtiesWithoutUser =>
      realtiesWithoutUser.map(stub => ({
        name: stub.name,
        address: stub.address,
        id: idFromUrl(stub.url)
      }))
    )
  }

  /** Use this with React.useEffect() and clearBookingsSubscription. */
  setBookingsSubscriptionRealty(realtyId: string) {
    this.subscribers[1].setRealtyId(realtyId)
  }

  /** Use this with React.useEffect() and clearBookingsSubscription. */
  setBookingsSubscriptionClient(clientId: string) {
    this.subscribers[1].setClientId(clientId)
  }

  /** Use this with React.useEffect() and setBookingsSubscription. */
  clearBookingsSubscription() {
    this.subscribers[1].clearEntityId()
  }
}
