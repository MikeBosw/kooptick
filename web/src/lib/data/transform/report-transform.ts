import { GetInvoicesInRangeQueryResult } from "../../../generated/graphql"
import InvoiceComposite from "../../../entity/invoice-composite"
import Client from "../../../entity/client"

export type InvoicesInRange = NonNullable<GetInvoicesInRangeQueryResult["data"]>

export const tally = (
  invoices: InvoicesInRange
): {
  invoiceCount: number
  bookingCount: number
  activityCount: number
} => {
  const invoiceIdsForBookings =
    invoices?.invoice_bookings_dates_view?.map((invoice) => invoice.invoice_id) || []
  const invoiceIdsForActivities =
    invoices?.invoice_activities_dates_view?.map((invoice) => invoice.invoice_id) || []
  const invoiceCount = new Set(invoiceIdsForBookings.concat(invoiceIdsForActivities)).size
  const bookingCount = invoices?.invoice_bookings_dates_view_aggregate.aggregate?.count || 0
  const activityCount = invoices?.invoice_activities_dates_view_aggregate.aggregate?.count || 0
  return { invoiceCount, bookingCount, activityCount }
}

export type ReportInvoiceTally = {
  invoiceCount: number
  bookingCount: number
  activityCount: number
  bucketCount: number
}

export const tallyInvoices = (
  invoicesUnfiltered: readonly InvoiceComposite[],
  exclude: ReadonlySet<string>,
  bucketing: "owner" | "realty"
): ReportInvoiceTally => {
  const invoices = invoicesUnfiltered.filter((i) => !exclude.has(i.id))
  const invoiceCount = new Set(invoices.map((i) => i.id)).size
  const buckets = new Set<string>()
  const bookingCount = invoices.map((i) => i.bookings.length).reduce((a, b) => a + b, 0)
  const activityCount = invoices.map((i) => i.activities.length).reduce((a, b) => a + b, 0)
  invoices.forEach((i) => {
    i.bookings.forEach((b) => buckets.add(bucketing === "realty" ? b.realty.id : i.client.id))
    i.activities.forEach((a) => buckets.add(bucketing === "realty" ? a.realty.id : i.client.id))
  })
  return { invoiceCount, bookingCount, activityCount, bucketCount: buckets.size }
}

export const extractClientIds = (invoices: InvoicesInRange): { clientIds: ReadonlySet<string> } => {
  const invoiceIdsForBookings =
    invoices?.invoice_bookings_dates_view?.map((invoice) => invoice.client_id) || []
  const invoiceIdsForActivities =
    invoices?.invoice_activities_dates_view?.map((invoice) => invoice.client_id) || []
  return { clientIds: new Set(invoiceIdsForBookings.concat(invoiceIdsForActivities)) }
}

export const extractInvoiceIds = (
  invoices: InvoicesInRange,
  clients: readonly Client[]
): { invoiceIds: ReadonlySet<string> } => {
  const clientIds = new Set(clients.map((client) => client.id))
  const invoiceIdsForBookings =
    invoices?.invoice_bookings_dates_view
      ?.filter((invoice) => clientIds.has(invoice.client_id))
      .map((invoice) => invoice.invoice_id) || []
  const invoiceIdsForActivities =
    invoices?.invoice_activities_dates_view
      ?.filter((invoice) => clientIds.has(invoice.client_id))
      .map((invoice) => invoice.invoice_id) || []
  return { invoiceIds: new Set(invoiceIdsForBookings.concat(invoiceIdsForActivities)) }
}
