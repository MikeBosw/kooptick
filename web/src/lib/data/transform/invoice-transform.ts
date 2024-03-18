import {
  GetInvoiceQuery,
  InitInvoicesHeavyQuery,
  InitInvoicesQuery,
} from "../../../generated/graphql"
import Invoice from "../../../entity/invoice"
import InvoiceComposite from "../../../entity/invoice-composite"
import { clientFromKtg } from "./client-transform"
import { bookingFromKtg } from "./booking-transform"
import { bookingValuationFromKtg } from "./booking-valuation-transform"
import { activityCompositeFromKtg } from "./activity-transform"
import InvoiceCompositeRenderMeta from "../../../component/entity-render/invoice-composite-render"
import { invoiceValuationFromKtg } from "./invoice-valuation-transform"
import { be } from "../../nulls"
import { KooptianPrefs } from "../../../entity/kooptian-prefs"
import { realtyFromKtg } from "./realty-transform"
import Realty from "../../../entity/realty"
import BookingComposite, {
  BookingCompositeMeta,
  toBookingComposite,
} from "../../../entity/booking-composite"
import InvoiceStub from "../../../entity/invoice-stub"
import InvoiceStubRenderMeta from "../../../component/entity-render/invoice-stub-render"
import moment from "moment"
import { createComputationContext } from "../../invoice/booking-computation"

const invoiceEntityFromKtg = (i: InitInvoicesQuery["invoice"][0]): Invoice => ({
  ...i,
  realtyId: i.realty_id,
  intendedStartOfBookings: i.intended_start_of_bookings
    ? moment(i.intended_start_of_bookings)
    : null,
  intendedEndOfBookings: i.intended_end_of_bookings ? moment(i.intended_end_of_bookings) : null,
  whenBeginsToExist: i.when_begins_to_exist ? moment(i.when_begins_to_exist) : null,
  invoiceNumber: i.invoice_number,
})

export const invoiceFromKtg = (
  i: GetInvoiceQuery["invoice"][0] | InitInvoicesHeavyQuery["invoice"][0],
  validation: "validate" | "skipValidation"
): InvoiceComposite => {
  const invoice = invoiceEntityFromKtg(i)
  const client = clientFromKtg(be(i.client_version))
  const valuation = invoiceValuationFromKtg(be(i.invoice_valuation_version))
  const realtyByIdRevision = new Map<string, Realty>()

  function toRealtyKey(realty: { id: string; revision: number }) {
    return `${realty.id} v${realty.revision}`
  }

  i.invoice_bookings.forEach((b) => {
    const realty = be(b.booking_version?.realty_version)
    const key = toRealtyKey(realty)
    if (realtyByIdRevision.has(key)) {
      return
    }
    realtyByIdRevision.set(key, realtyFromKtg(realty))
  })
  const meta = BookingCompositeMeta.create()
  const emails = i.invoice_emails
  const revision = be(i.invoice_revisions_aggregate.aggregate?.max?.revision, "invoice revision #")
  // for some reason this type needs to be explicit, else we get an error when try to call .filter()
  type InvoiceBookingKtg = GetInvoiceQuery["invoice"][0]["invoice_bookings"][0]
  const bookings: BookingComposite[] = (i.invoice_bookings as ReadonlyArray<InvoiceBookingKtg>)
    .filter((b) => !b.deleted_from_invoice)
    .map((b) => {
      const bookingValuation = bookingValuationFromKtg(be(b.booking_valuation_version), validation)
      const prefs = be(i.client_version?.kooptian).prefs as KooptianPrefs
      const realty = be(realtyByIdRevision.get(toRealtyKey(be(b.booking_version?.realty_version))))
      const booking = bookingFromKtg(be(b.booking_version))
      return toBookingComposite(
        {
          booking,
          valuation: bookingValuation,
          context: createComputationContext(
            client,
            realty,
            prefs,
            booking,
            bookingValuation.netIncome.codeVersion || 0
          ),
          realty,
        },
        meta
      )
    })
  const activities = i.invoice_activities
    .filter((a) => !a.deleted_from_invoice)
    .map((a) =>
      activityCompositeFromKtg(
        a.id,
        { ...a.activity, happened_ts: Date.parse(a.happened_ts) },
        be(a.realty_version)
      )
    )
  return {
    ...invoice,
    client,
    bookings,
    activities,
    valuation,
    emails,
    revision,
    kind: "invoiceComposite",
    meta: InvoiceCompositeRenderMeta.create(),
  }
}

export const invoiceStubFromKtg = (i: InitInvoicesQuery["invoice"][0]): InvoiceStub => {
  const invoice = invoiceEntityFromKtg(i)
  const client = clientFromKtg(be(i.client_version))
  const valuation = invoiceValuationFromKtg(be(i.invoice_valuation_version))

  const emails = i.invoice_emails
  const revision = be(i.invoice_revisions_aggregate.aggregate?.max?.revision, "invoice revision #")
  return {
    ...invoice,
    client,
    valuation,
    emails,
    revision,
    kind: "invoiceStub",
    meta: InvoiceStubRenderMeta.create(),
  }
}

export const invoiceStubsFromKtg = (
  invoices: InitInvoicesQuery["invoice"]
): ReadonlyArray<InvoiceStub> => invoices.map((i) => invoiceStubFromKtg(i))

export const invoicesFromKtg = (
  invoices: InitInvoicesHeavyQuery["invoice"]
): ReadonlyArray<InvoiceComposite> => invoices.map((i) => invoiceFromKtg(i, "skipValidation"))
