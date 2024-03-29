import { Entity, entityMetaFactory } from "./entity"
import InvoiceComposite from "./invoice-composite"

export default interface InvoiceStub
  extends Omit<InvoiceComposite, "id" | "bookings" | "activities" | "meta" | "kind">,
    Entity<InvoiceStub> {
  readonly id: string
  readonly kind: "invoiceStub"
  readonly sendUnderway?: boolean
}

export const InvoiceStubMeta = entityMetaFactory<InvoiceStub>(() => ({
  sort: ["name", "client"],
  kind: "invoiceStub",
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
    client: {
      name: "Client",
      contentType: "complex",
      comparator: (a, b) => a.name.localeCompare(b.name),
    },
    valuation: { name: "Invoice Valuation (unused)", contentType: "complex" },
    emails: { name: "Emails", contentType: "complex" },
    revision: { name: "Revision", contentType: "numeric" },
    deleted: { name: "Deleted" },
    reportable: { name: "Reportable" },
    whenBeginsToExist: { name: "Will Exist as of", contentType: "timestamp" },
    realtyId: { name: "Property", contentType: "complex" },
    invoiceNumber: { name: "Invoice Number", contentType: "numeric" },
    sendUnderway: { name: "Transmission Underway" },
  },
}))
