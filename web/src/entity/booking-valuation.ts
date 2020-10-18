import Booking from "./booking"

export type BookingValuation = {
  computeIncomeCents: (booking: Booking) => number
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

export type BookingNamedFee = VendorFee | KooptianFee

export default interface BookingValuationCustom extends BookingValuation {
  readonly id: string
  readonly isDefault?: undefined
}

export interface BookingValuationDefault extends BookingValuation {
  readonly isDefault: true
}
