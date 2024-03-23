import InvoiceComposite from "../../entity/invoice-composite"
import Realty from "../../entity/realty"
import Client from "../../entity/client"
import { Moment } from "moment"
import Booking from "../../entity/booking"
import ActivityComposite from "../../entity/activity-composite"

export type Financials = {
  payoutCents: number
  salesTaxCents: number
  totalTaxAndFeeCents: number
  activityCents: number
  incomeCents: number
  cleaningFeeCents: number
  managementFeeCents: number
  paymentProcessingFeeCents: number
  platformFeeCents: number
  bookings: {
    readonly platform: string
    readonly checkIn: Moment
    readonly checkOut: Moment
    readonly bookingId: string
    readonly payoutCents: number
    readonly salesTaxCents: number
    readonly totalTaxAndFeeCents: number
    readonly incomeCents: number
    readonly paymentProcessingFeeCents: number
    readonly platformFeeCents: number
    readonly cleaningFeeCents: number
    readonly managementFeeCents: number
  }[]
  activities: { readonly activityId: string; readonly maintenanceFeeCents: number }[]
}

export type Bucket = {
  readonly id: string
  readonly nameOrNumber: string | number
}

type FinancialsAndBucketsOf<T extends Bucket> = {
  readonly financialsByBucket: ReadonlyMap<string, Financials>
  readonly totalFinancials: Readonly<Financials>
  readonly bucketById: ReadonlyMap<string, T>
}

export type FinancialsAndInvoices = FinancialsAndBucketsOf<InvoiceComposite & Bucket>

export type FinancialsAndBuckets =
  | (FinancialsAndBucketsOf<InvoiceComposite & Bucket> & {
      bucketType: "invoice"
    })
  | (FinancialsAndBucketsOf<Realty & Bucket> & {
      bucketType: "realty"
    })
  | (FinancialsAndBucketsOf<Client & Bucket> & {
      bucketType: "owner"
    })
  | (FinancialsAndBucketsOf<(ActivityComposite | Booking) & Bucket> & {
      bucketType: "item"
    })
