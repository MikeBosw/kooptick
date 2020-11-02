import Booking from "./booking"

export type BookingValuation = {
  readonly default: boolean
  readonly computeIncomeCents: (booking: Booking) => number
  readonly namedFees: readonly BookingNamedFee[]
  readonly netIncome: BookingValuationFormula
}

export type KooptianFee = {
  kind: "fee-kooptian"
  varName: string
  displayName: string
  expression: string
}
export type VendorFee = {
  kind: "fee-vendor"
  varName: string
  vendorFeeName: string
}

export type BookingValuationFormula = { expression: string }

export type BookingNamedFee = VendorFee | KooptianFee

export default interface BookingValuationCustom extends BookingValuation {
  readonly id: string
  readonly isDefault?: undefined
}

export interface BookingValuationDefault extends BookingValuation {
  readonly isDefault: true
}
