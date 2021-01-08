import { InitInvoicesQuery } from "../../../generated/graphql"
import Invoice from "../../../entity/invoice"
import InvoiceComposite from "../../../entity/invoice-composite"
import { clientFromKtg } from "./client-transform"
import { bookingFromKtg } from "./booking-transform"
import { bookingValuationFromKtg } from "./booking-valuation-transform"
import { activityCompositeFromKtg } from "./activity-transform"
import InvoiceCompositeRenderMeta from "../../../component/entity-render/invoice-composite-render"
import { BookingBookingValuation } from "../invoice-ops"
import { invoiceValuationFromKtg } from "./invoice-valuation-transform"
import { getFallbackCleaningFeeCents } from "../../invoice/booking-computation"
import { beOrElse } from "../../nulls"

const invoiceStubFromKtg = (i: InitInvoicesQuery["invoice"][0]): Invoice => ({
  ...i,
  defaultBookingValuation: bookingValuationFromKtg(i.default_booking_valuation, "validate"),
})

export const invoiceFromKtg = (
  i: InitInvoicesQuery["invoice"][0],
  validation: "validate" | "skipValidation"
): InvoiceComposite => {
  const invoice = invoiceStubFromKtg(i)
  const client = clientFromKtg(i.client)
  const valuation = invoiceValuationFromKtg(i.invoice_valuation)
  const bookings: BookingBookingValuation[] = i.invoice_bookings
    .filter((b) => !b.deleted_from_invoice)
    .map((b) => {
      const bookingValuation = bookingValuationFromKtg(b.booking_valuation, validation)
      const customCleaningFeeCents = b.booking.realty.customCleaningFeeCents
      const vendorCleaningFeeCents = b.booking.realty.cleaningFeeCents
      const cleaningFeeCents = beOrElse(
        customCleaningFeeCents,
        beOrElse(vendorCleaningFeeCents, getFallbackCleaningFeeCents(bookingValuation))
      )
      return {
        booking: bookingFromKtg(b.booking),
        valuation: bookingValuation,
        context: {
          cleaningFeeCents,
        },
      }
    })
  const activities = i.invoice_activities
    .filter((a) => !a.deleted_from_invoice)
    .map((a) => ({ ...a.activity, happened_ts: Date.parse(a.happened_ts) }))
    .map(activityCompositeFromKtg)
  return {
    ...invoice,
    client,
    bookings,
    activities,
    valuation,
    kind: "invoiceComposite",
    meta: InvoiceCompositeRenderMeta.create(),
  }
}

export const invoicesFromKtg = (
  invoices: InitInvoicesQuery["invoice"],
  validation: "validate" | "skipValidation"
): ReadonlyArray<InvoiceComposite> => invoices.map((i) => invoiceFromKtg(i, validation))
