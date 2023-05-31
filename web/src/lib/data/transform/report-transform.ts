import { GetInvoicesInRangeQueryResult } from "../../../generated/graphql"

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

export const tallyClients = (invoices: InvoicesInRange): { clientIds: ReadonlySet<string> } => {
  const invoiceIdsForBookings =
    invoices?.invoice_bookings_dates_view?.map((invoice) => invoice.client_id) || []
  const invoiceIdsForActivities =
    invoices?.invoice_activities_dates_view?.map((invoice) => invoice.client_id) || []
  return { clientIds: new Set(invoiceIdsForBookings.concat(invoiceIdsForActivities)) }
}
