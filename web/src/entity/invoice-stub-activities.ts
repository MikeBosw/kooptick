import { Entity, entityMetaFactory } from "./entity"
import InvoiceComposite from "./invoice-composite"

export default interface InvoiceStubActivities
  extends Omit<InvoiceComposite, "id" | "bookings" | "emails" | "valuation" | "meta" | "kind">,
    Entity<InvoiceStubActivities> {
  readonly id: string
  readonly kind: "invoiceStubActivities"
}

export const InvoiceStubActivitiesMeta = entityMetaFactory<InvoiceStubActivities>(() => ({
  sort: ["name", "client"],
  kind: "invoiceStubActivities",
  words: {
    singular: "invoice",
    plural: "invoices",
  },
  fields: {
    activities: { name: "Activities", contentType: "complex" },
    date: { name: "Created", modifiable: false },
    intendedStartOfBookings: { name: "Period Start", modifiable: true },
    intendedEndOfBookings: { name: "Period End", modifiable: true },
    name: { name: "Title", order: "desc", modifiable: true },
    archived: { name: "Archived", modifiable: true },
    client: {
      name: "Client",
      contentType: "complex",
      comparator: (a, b) => a.name.localeCompare(b.name),
    },
    revision: { name: "Revision", contentType: "numeric" },
    deleted: { name: "Deleted" },
    reportable: { name: "Reportable" },
    whenBeginsToExist: { name: "Will Exist as of", contentType: "timestamp" },
    realtyId: { name: "Property", contentType: "complex" },
    invoiceNumber: { name: "Invoice Number", contentType: "numeric" },
  },
}))
