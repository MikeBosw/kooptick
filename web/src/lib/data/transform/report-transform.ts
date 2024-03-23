import { GetInvoicesInRangeQueryResult } from "../../../generated/graphql"

export type InvoicesInRange = NonNullable<GetInvoicesInRangeQueryResult["data"]>

export const tally = (
  invoices: InvoicesInRange
): {
  invoiceCount: number
  bookingCount: number
  activityCount: number
} => {
  const invoiceCount = invoices.invoice.length
  const bookingCount = invoices.invoice
    .map((i) => i.invoice_bookings_aggregate.aggregate?.count || 0)
    .reduce((a, b) => a + b, 0)
  const activityCount = invoices.invoice
    .map((i) => i.invoice_activities_aggregate.aggregate?.count || 0)
    .reduce((a, b) => a + b, 0)
  return { invoiceCount, bookingCount, activityCount }
}

export type ReportInvoiceTally = {
  invoiceCount: number
  bookingCount: number
  activityCount: number
  buckets: ReadonlySet<string>
  error: string | null
}

export const extractClientIds = (invoices: InvoicesInRange): { clientIds: ReadonlySet<string> } => {
  return {
    clientIds: new Set(invoices.invoice?.map((invoice) => invoice.client_id)),
  }
}

export const extractInvoiceIds = (
  invoices: InvoicesInRange
): { invoiceIds: ReadonlySet<string> } => {
  return { invoiceIds: new Set(invoices.invoice.map((i) => i.invoice_id)) }
}
