import { FetchResult, gql, useSubscription } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import {
  CreateInvoiceMutation,
  CreateInvoiceMutationVariables,
  StreamInvoicesSubscription,
  StreamInvoicesSubscriptionVariables,
  UpdateInvoiceMutation,
} from "../../generated/graphql"
import { be } from "../nulls"
import Kooptian from "../../entity/kooptian"
import { invoiceFromKtg, invoicesFromKtg } from "./transform/invoice-transform"
import Booking from "../../entity/booking"
import BookingValuation from "../../entity/booking-valuation"
import InvoiceComposite from "../../entity/invoice-composite"
import Client from "../../entity/client"
import Arrays from "../arrays"
import JsonSafe from "../json-safe"
import { useAlerts } from "../alerts/alerts-context"
import { AlertError } from "../alerts/alerts"
import { InvoiceValuation } from "../../entity/invoice-valuation"

Arrays.extend()

// According to apollographql.com/docs/angular/features/subscriptions/#when-to-use-subscriptions, we
// should not be using a subscription here. "In most cases, intermittent polling or manual
// refetching are actually the best way to keep your client up to date." Whoops.
const STREAM_ALL = gql`
  subscription StreamInvoices($username: String!) {
    invoice(where: { client: { kooptian: { username: { _eq: $username } } } }) {
      archived
      name
      id
      client {
        email
        first_name
        last_name
        mailing_address
        phone_number
        hostfully_client {
          blob
        }
        id
      }
      invoice_activities {
        activity {
          name
          cost_cents
          details
          happened_ts
          id
          realty {
            address
            id
            name
            time_zone_id
          }
        }
        deleted_from_invoice
      }
      invoice_bookings {
        deleted_from_invoice
        booking {
          id
          end_ts
          start_ts
          realty {
            address
            name
            time_zone_id
            id
          }
          hostfully_booking_lead {
            blob
          }
          hostfully_booking_order {
            blob
          }
        }
        id
        booking_valuation {
          field_names
          id
          named_fee_formulas
          net_income_formula
          is_default
        }
      }
    }
  }
`
// Depending on how you interpret apollo docs, a refetch of this query supposedly updates the cache,
// which supposedly should affect consumers of the STREAM_ALL subscription.
const QUERY_ONE = gql`
  query GetInvoice($id: uuid!) {
    invoice(where: { id: { _eq: $id } }) {
      archived
      name
      id
      invoice_activities {
        activity {
          id
        }
        deleted_from_invoice
      }
      invoice_bookings {
        deleted_from_invoice
        booking {
          id
        }
        id
        booking_valuation {
          field_names
          id
          named_fee_formulas
          net_income_formula
          is_default
        }
      }
    }
  }
`

const CREATE_ONE = gql`
  mutation CreateInvoice($clientId: uuid!, $name: String!, $invoice_valuation_id: uuid!) {
    insert_invoice(
      objects: { client_id: $clientId, name: $name, invoice_valuation_id: $invoice_valuation_id }
    ) {
      returning {
        archived
        name
        id
        client {
          email
          first_name
          last_name
          mailing_address
          phone_number
          hostfully_client {
            blob
          }
          id
        }
        invoice_activities {
          activity {
            name
            cost_cents
            details
            happened_ts
            id
            realty {
              address
              id
              name
              time_zone_id
            }
          }
          deleted_from_invoice
        }
        invoice_bookings {
          deleted_from_invoice
          booking {
            id
            end_ts
            start_ts
            realty {
              address
              name
              time_zone_id
              id
            }
            hostfully_booking_lead {
              blob
            }
            hostfully_booking_order {
              blob
            }
          }
          id
          booking_valuation {
            field_names
            id
            named_fee_formulas
            net_income_formula
            is_default
          }
        }
      }
    }
  }
`

const UPDATE_INVOICE = gql`
  mutation UpdateInvoice(
    $bookings: [invoice_booking_insert_input!]!
    $invoiceName: String
    $invoiceArchived: Boolean
  ) {
    insert_invoice_booking(
      objects: $bookings
      on_conflict: {
        constraint: invoice_booking_invoice_id_booking_id_key
        update_columns: deleted_from_invoice
      }
    ) {
      affected_rows
    }
    update_invoice(where: {}, _set: { name: $invoiceName, archived: $invoiceArchived }) {
      affected_rows
    }
  }
`

let cached: KooptianInvoices | undefined

export type BookingBookingValuation = {
  readonly booking: Booking
  readonly valuation: BookingValuation
}

export type KooptianInvoices = {
  readonly kooptian: Kooptian
  readonly invoices: ReadonlyArray<InvoiceComposite>
}

const computeBookingDelta = (
  prev: InvoiceComposite,
  next: InvoiceComposite
): readonly { booking_id: string; invoice_id: string; deleted_from_invoice: boolean }[] => {
  if (prev.id !== next.id) {
    throw new Error(`invoices have different ids: ${prev.id}, ${next.id}`)
  }
  const prevIds = new Set<string>(prev.bookings.map((b) => b.booking.id))
  const nextIds = new Set<string>(next.bookings.map((b) => b.booking.id))
  console.log("prev:", prev, "next:", next)
  const nuked = prev.bookings
    .filter((b) => !nextIds.has(b.booking.id))
    .map((b) => ({
      booking_id: b.booking.id,
      invoice_id: prev.id,
      deleted_from_invoice: true,
    }))
  const added = next.bookings
    .filter((b) => !prevIds.has(b.booking.id))
    .map((b) => ({
      booking_id: b.booking.id,
      invoice_id: prev.id,
      deleted_from_invoice: false,
    }))
  return nuked.concat(added)
}

export const useUpdateInvoice = (): ((
  invoiceOld: InvoiceComposite,
  invoiceNew: InvoiceComposite
) => Promise<InvoiceComposite>) => {
  const { ktg, kooptian } = useAuth()
  return async (old, updated) => {
    if (!ktg || !kooptian) {
      throw new Error("Kooptian was not logged in but somehow was able to try to upsert bookings")
    }
    if (old.id !== updated.id) {
      throw new Error(`attempted to change the id of invoice ${old.id} to ${updated.id}`)
    }
    if (old.client !== updated.client) {
      throw new Error(`attempted to change invoice ${old.id}'s client`)
    }
    const { archived: invoiceArchived, name: invoiceName } = updated
    const bookings = computeBookingDelta(old, updated)
    if (invoiceArchived === old.archived && invoiceName === old.name && bookings.length === 0) {
      return updated
    }
    let update: FetchResult<UpdateInvoiceMutation>
    try {
      console.log(
        `updating bookings of invoice ${old.id} to ${JsonSafe.stringify({
          bookings,
          invoiceArchived,
          invoiceName,
        })}`
      )
      update = await ktg.mutate<UpdateInvoiceMutation>({
        mutation: UPDATE_INVOICE,
        variables: { bookings, invoiceArchived, invoiceName },
        refetchQueries: [{ query: QUERY_ONE, variables: { id: updated.id } }],
        awaitRefetchQueries: true,
      })
    } catch (e) {
      console.log("error attempting to upsert invoices:", e)
      throw e
    }
    const { errors } = update
    if (errors && errors.length) {
      errors.forEach((error) => {
        console.error("error upserting invoice:", error)
      })
      throw new Error("could not upsert invoice: " + JsonSafe.stringify(errors))
    }
    return updated
  }
}

export const useCreateInvoice = (): ((
  name: string,
  client: Client,
  valuation: InvoiceValuation
) => Promise<InvoiceComposite>) => {
  const { ktg } = useAuth()
  const { alerter } = useAlerts()
  return async (name, client, valuation) => {
    if (!ktg) {
      throw new Error(
        "Kooptian, having not been fully signed in, was prematurely invited to create invoice"
      )
    }
    console.log(`creating invoice ${name} for client ${client.name}`)
    const { data, errors } = await ktg.mutate<
      CreateInvoiceMutation,
      CreateInvoiceMutationVariables
    >({
      mutation: CREATE_ONE,
      variables: { name, clientId: client.id, invoice_valuation_id: valuation.id },
    })
    if (errors && errors.length) {
      errors.forEach((error) => {
        console.error("error creating invoice:", error)
      })
      throw new Error("could not create invoice: " + JsonSafe.stringify(errors))
    }
    const result = data?.insert_invoice?.returning.first()
    if (!result) {
      throw new Error("tried to create invoice but no result was returned")
    }
    try {
      return invoiceFromKtg(result, "validate")
    } catch (e) {
      if (e instanceof AlertError) {
        alerter.tellAdmin(e.key, e.message, e.cause)
      }
      return invoiceFromKtg(result, "skipValidation")
    }
  }
}

export const useInvoiceStream = (): KtgResult<KooptianInvoices> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  const { alerter } = useAlerts()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const { data: info, error, loading } = useSubscription<
    StreamInvoicesSubscription,
    StreamInvoicesSubscriptionVariables
  >(STREAM_ALL, {
    variables: { username: kooptian.username },
  })
  if (cached && loading) {
    return { data: cached, loading: false }
  }
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { loading: true }
  }
  let invoices: ReadonlyArray<InvoiceComposite>
  try {
    invoices = invoicesFromKtg(be(info).invoice, "validate")
  } catch (e) {
    if (e instanceof AlertError) {
      alerter.tellAdmin(e.key, e.message, e.cause)
    }
    invoices = invoicesFromKtg(be(info).invoice, "skipValidation")
  }
  const data = {
    invoices,
    kooptian,
  }
  cached = data
  return { data, loading: false }
}
