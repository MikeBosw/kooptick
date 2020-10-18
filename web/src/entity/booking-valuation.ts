import Booking from "./booking"

export type BookingValuation = {
  computeIncomeCents: (booking: Booking) => number
  computeNamedFees: (booking: Booking) => readonly { name: string; cents: number }[]
}

export default interface BookingValuationCustom extends BookingValuation {
  readonly id: string
  readonly isDefault?: undefined
}

export interface BookingValuationDefault extends BookingValuation {
  readonly isDefault: true
}
