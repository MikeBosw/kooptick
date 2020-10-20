import {
  Activity as ActivityKtg,
  Booking as BookingKtg,
  BookingValuation as BookingValuationKtg,
  Client as ClientKtg,
  HostfullyBookingLead as HostfullyBookingLeadKtg,
  HostfullyBookingOrder as HostfullyBookingOrderKtg,
  HostfullyClient as HostfullyClientKtg,
  Invoice as InvoiceKtg,
  InvoiceActivity as InvoiceActivityKtg,
  InvoiceBooking as InvoiceBookingKtg,
  Maybe,
  Realty as RealtyKtg,
} from "../../../generated/graphql"
import Invoice from "../../../entity/invoice"
import InvoiceComposite from "../../../entity/invoice-composite"
import { clientFromKtg } from "./client-transform"
import { bookingFromKtg } from "./booking-transform"
import { bookingValuationFromKtg } from "./booking-valuation-transform"
import { activityFromKtg } from "./activity-transform"
import InvoiceCompositeRenderMeta from "../../../component/entity-render/invoice-composite-render"
import { BookingBookingValuation } from "../invoice-ops"
import { BookingMeta } from "../../../entity/booking"
import { ActivityMeta } from "../../../entity/activity"
import { ClientMeta } from "../../../entity/client"

const invoiceStubFromKtg = (i: Pick<InvoiceKtg, "id" | "archived" | "name">): Invoice => ({
  ...i,
})

type InvoiceCompositeResult = Pick<InvoiceKtg, "archived" | "name" | "id"> & {
  readonly client: Pick<
    ClientKtg,
    "email" | "first_name" | "last_name" | "mailing_address" | "phone_number" | "id"
  > & { readonly hostfully_client?: Maybe<Pick<HostfullyClientKtg, "blob">> }
  readonly invoice_activities: ReadonlyArray<
    Pick<InvoiceActivityKtg, "deleted_from_invoice"> & {
      readonly activity: Pick<
        ActivityKtg,
        "name" | "cost_cents" | "details" | "happened_ts" | "id"
      > & {
        readonly realty?: Maybe<Pick<RealtyKtg, "address" | "id" | "name" | "time_zone_id">>
      }
    }
  >
  readonly invoice_bookings: ReadonlyArray<
    Pick<InvoiceBookingKtg, "deleted_from_invoice" | "id"> & {
      readonly booking: Pick<BookingKtg, "id" | "end_ts" | "start_ts"> & {
        readonly realty: Pick<RealtyKtg, "address" | "name" | "time_zone_id" | "id">
        readonly hostfully_booking_lead?: Maybe<Pick<HostfullyBookingLeadKtg, "blob">>
        readonly hostfully_booking_order?: Maybe<Pick<HostfullyBookingOrderKtg, "blob">>
      }
      readonly booking_valuation: Pick<
        BookingValuationKtg,
        "field_names" | "id" | "named_fee_formulas" | "net_income_formula" | "is_default"
      >
    }
  >
}

export const invoiceFromKtg = (
  i: InvoiceCompositeResult,
  validation: "validate" | "skipValidation"
): InvoiceComposite => {
  const invoice = invoiceStubFromKtg(i)
  const client = clientFromKtg(i.client, ClientMeta.create())
  const bookingMeta = BookingMeta.create()
  const bookings: BookingBookingValuation[] = i.invoice_bookings
    .filter((b) => !b.deleted_from_invoice)
    .map((b) => {
      return {
        booking: bookingFromKtg(b.booking, bookingMeta),
        valuation: bookingValuationFromKtg(b.booking_valuation, validation),
      }
    })
  const activityMeta = ActivityMeta.create()
  const activities = i.invoice_activities
    .filter((a) => !a.deleted_from_invoice)
    .map((a) => a.activity)
    .map((a) => {
      return activityFromKtg(a, activityMeta)
    })
  return {
    ...invoice,
    client,
    bookings,
    activities,
    kind: "invoiceComposite",
    meta: InvoiceCompositeRenderMeta.create(),
  }
}

export const invoicesFromKtg = (
  invoices: ReadonlyArray<InvoiceCompositeResult>,
  validation: "validate" | "skipValidation"
): ReadonlyArray<InvoiceComposite> => invoices.map((i) => invoiceFromKtg(i, validation))
