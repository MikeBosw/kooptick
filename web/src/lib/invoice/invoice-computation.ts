import Booking, { SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import BookingValuationCustom, { BookingValuationDefault } from "../../entity/booking-valuation"

export const computeRevenueCents = (booking: Booking): number => {
  return booking.revenueCents - (booking.feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0)
}

export const computeFees = (
  fees: ReadonlyMap<string, number>,
  booking: Booking,
  valuation: BookingValuationCustom | BookingValuationDefault
): number => {
  return computeRevenueCents(booking) - valuation.computeIncomeCents(booking)
}
