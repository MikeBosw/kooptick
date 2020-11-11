import Booking from "./booking"

export type KooptianFee = {
  kind: "fee-kooptian"
  varName: string
  displayName: string
  expression: string
  description: string
}
export type VendorFee = {
  kind: "fee-vendor"
  varName: string
  vendorFeeName: string
  description: string
}

export type BookingValuationFormula = { expression: string }

export type BookingNamedFee = VendorFee | KooptianFee

export default interface BookingValuation {
  readonly id: string
  readonly isDefault: boolean
  readonly computeIncomeCents: (booking: Booking) => number
  readonly namedFees: readonly BookingNamedFee[]
  readonly netIncome: BookingValuationFormula
}
