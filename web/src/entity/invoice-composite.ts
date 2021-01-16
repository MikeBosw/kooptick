import Invoice from "./invoice"
import Client from "./client"
import ActivityComposite from "./activity-composite"
import { BookingBookingValuation } from "../lib/data/invoice-ops"
import { Entity, entityMetaFactory } from "./entity"
import { InvoiceValuation } from "./invoice-valuation"
import BookingValuation from "./booking-valuation"

export default interface InvoiceComposite extends Omit<Invoice, "id">, Entity<InvoiceComposite> {
  readonly id: string
  readonly kind: "invoiceComposite"
  readonly client: Client
  readonly bookings: ReadonlyArray<BookingBookingValuation>
  readonly activities: ReadonlyArray<ActivityComposite>
  readonly valuation: InvoiceValuation
}

export const InvoiceCompositeMeta = entityMetaFactory<InvoiceComposite>(() => ({
  sort: ["name"],
  kind: "invoiceComposite",
  words: {
    singular: "invoice",
    plural: "invoices",
  },
  fields: {
    date: { name: "Date", modifiable: true },
    name: { name: "Title", order: "desc", modifiable: true },
    archived: { name: "Archived", modifiable: true },
    activities: { name: "Activities", contentType: "complex" },
    bookings: { name: "Bookings", contentType: "complex" },
    client: { name: "Client", contentType: "complex" },
    valuation: { name: "Invoice Valuation (unused)", contentType: "complex" },
    defaultBookingValuation: { name: "Valuation", contentType: "complex" },
  },
}))
