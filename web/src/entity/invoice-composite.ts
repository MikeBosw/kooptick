import Invoice from "./invoice"
import Client from "./client"
import ActivityComposite from "./activity-composite"
import { Entity, entityMetaFactory } from "./entity"
import { InvoiceValuation } from "./invoice-valuation"
import BookingComposite from "./booking-composite"
import { InvoiceEmail } from "./invoice-email"

export default interface InvoiceComposite extends Omit<Invoice, "id">, Entity<InvoiceComposite> {
  readonly id: string
  readonly kind: "invoiceComposite"
  readonly client: Client
  readonly bookings: ReadonlyArray<BookingComposite>
  readonly activities: ReadonlyArray<ActivityComposite>
  readonly emails: ReadonlyArray<InvoiceEmail>
  readonly valuation: InvoiceValuation
  /** Optional because we may have created the invoice locally. */
  readonly revision?: number
}

export const InvoiceCompositeMeta = entityMetaFactory<InvoiceComposite>(() => ({
  sort: ["name"],
  kind: "invoiceComposite",
  words: {
    singular: "invoice",
    plural: "invoices",
  },
  fields: {
    date: { name: "Created", modifiable: false },
    intendedStartOfBookings: { name: "Period Start", modifiable: true },
    intendedEndOfBookings: { name: "Period End", modifiable: true },
    name: { name: "Title", order: "desc", modifiable: true },
    archived: { name: "Archived", modifiable: true },
    activities: { name: "Activities", contentType: "complex" },
    bookings: { name: "Bookings", contentType: "complex" },
    client: { name: "Client", contentType: "complex" },
    valuation: { name: "Invoice Valuation (unused)", contentType: "complex" },
    emails: { name: "Emails", contentType: "complex" },
    revision: { name: "Revision", contentType: "numeric" },
    deleted: { name: "Deleted" },
    whenBeginsToExist: { name: "Will Exist as of", contentType: "timestamp" },
    reportable: { name: "Reportable" },
    realtyId: { name: "Property", contentType: "complex" },
    invoiceNumber: { name: "Invoice Number", contentType: "numeric" },
  },
}))
