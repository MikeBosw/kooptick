export type Financials = {
  payoutCents: number
  salesTaxCents: number
  totalTaxAndFeeCents: number
  maintenanceCents: number
  incomeCents: number
  cleaningFeeCents: number
  managementFeeCents: number
  bookings: {
    readonly bookingId: string
    readonly payoutCents: number
    readonly salesTax: number
    readonly totalTaxAndFeeCents: number
    readonly incomeCents: number
    readonly cleaningFeeCents: number
    readonly managementFeeCents: number
  }[]
  activities: { readonly activityId: string; readonly maintenanceFeeCents: number }[]
}

export type Bucket = {
  readonly id: string
  readonly name: string
}

export type FinancialsAndBuckets = {
  readonly financialsByBucket: ReadonlyMap<string, Financials>
  readonly totalFinancials: Readonly<Financials>
  readonly bucketById: ReadonlyMap<string, Bucket>
}
