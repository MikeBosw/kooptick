import Invoice from "./invoice"
import Client from "./client"
import ActivityComposite from "./activity-composite"
import { Entity, entityMetaFactory } from "./entity"
import { InvoiceValuation } from "./invoice-valuation"
import BookingComposite from "./booking-composite"
import { InvoiceEmail as InvoiceEmailKtg } from "../generated/graphql"

export type InvoiceEmail = Pick<
  InvoiceEmailKtg,
  | "id"
  | "when_requested"
  | "when_acked"
  | "when_failed"
  | "when_succeeded"
  | "rejection_remark"
  | "error_remark"
>

export default interface InvoiceComposite extends Omit<Invoice, "id">, Entity<InvoiceComposite> {
  readonly id: string
  readonly kind: "invoiceComposite"
  readonly client: Client
  readonly bookings: ReadonlyArray<BookingComposite>
  readonly activities: ReadonlyArray<ActivityComposite>
  readonly emails: ReadonlyArray<InvoiceEmail>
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
    emails: { name: "Emails", contentType: "complex" },
    deleted: { name: "Deleted" },
  },
}))
