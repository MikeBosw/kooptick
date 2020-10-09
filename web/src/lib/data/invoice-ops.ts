import { gql, useSubscription } from "@apollo/client"
import { KtgStream } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import { StreamInvoicesSubscription } from "../../generated/graphql"
import Client from "../../entity/client"
import { be } from "../nulls"
import Kooptian from "../../entity/kooptian"
import { invoiceFromKtg } from "./transform/invoice-transform"
import Booking from "../../entity/booking"
import Activity from "../../entity/activity"
import Invoice from "../../entity/invoice"
import { clientFromKtg } from "./transform/client-transform"
import { bookingFromKtg } from "./transform/booking-transform"
import BookingValuation from "../../entity/booking-valuation"
import { bookingValuationFromKtg } from "./transform/booking-valuation-transform"
import { activityFromKtg } from "./transform/activity-transform"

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
        }
      }
    }
  }
`

let cached: KooptianInvoices | undefined

export type BookingBookingValuation = {
  readonly booking: Booking
  readonly valuation: BookingValuation
}

export type InvoiceClientBookingsActivities = {
  readonly invoice: Invoice
  readonly client: Client
  readonly bookings: ReadonlyArray<BookingBookingValuation>
  readonly activities: ReadonlyArray<Activity>
}

export type KooptianInvoices = {
  readonly kooptian: Kooptian
  readonly invoices: ReadonlyArray<InvoiceClientBookingsActivities>
}

export const useInvoiceStream = (): KtgStream<KooptianInvoices> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const { data: info, error, loading } = useSubscription<StreamInvoicesSubscription>(STREAM_ALL, {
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

  const invoices: ReadonlyArray<InvoiceClientBookingsActivities> = be(info).invoice.map((i) => {
    const invoice = invoiceFromKtg(i)
    const client = clientFromKtg(i.client)
    const bookings: BookingBookingValuation[] = i.invoice_bookings.map((b) => {
      return {
        booking: bookingFromKtg(b.booking),
        valuation: bookingValuationFromKtg(b.booking_valuation),
      }
    })
    const activities = i.invoice_activities
      .filter((a) => !a.deleted_from_invoice)
      .map((a) => a.activity)
      .map(activityFromKtg)
    return { invoice, client, bookings, activities }
  })

  const data = {
    invoices,
    kooptian,
  }
  cached = data
  return { data, loading: false }
}
