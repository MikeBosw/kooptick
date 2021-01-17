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
import { be, beOrElse } from "../../nulls"
import { KooptianPrefs } from "../../../entity/kooptian-prefs"

const invoiceStubFromKtg = (i: InitInvoicesQuery["invoice"][0]): Invoice => ({
  ...i,
})

export const invoiceFromKtg = (
  i: InitInvoicesQuery["invoice"][0],
  validation: "validate" | "skipValidation"
): InvoiceComposite => {
  const invoice = invoiceStubFromKtg(i)
  const client = clientFromKtg(i.client)
  const valuation = invoiceValuationFromKtg(be(i.invoice_valuation_version))
  const bookings: BookingBookingValuation[] = i.invoice_bookings
    .filter((b) => !b.deleted_from_invoice)
    .map((b) => {
      const bookingValuation = bookingValuationFromKtg(be(b.booking_valuation_version), validation)
      const vendorCleaningFeeCents = b.booking_version?.realty_version?.cleaningFeeCents
      const prefs = i.client.kooptian.prefs as KooptianPrefs
      const cleaningFeeCents = beOrElse(vendorCleaningFeeCents, prefs.realties.cleaningFeeCents)
      const managementRate = i.client.management_rate || prefs.clients.managementRate
      return {
        booking: bookingFromKtg(be(b.booking_version)),
        valuation: bookingValuation,
        context: {
          cleaningFeeCents,
          managementRate,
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
