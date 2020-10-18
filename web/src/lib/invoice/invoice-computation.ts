import Booking, { SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import BookingValuationCustom, { BookingValuationDefault } from "../../entity/booking-valuation"
import { be } from "../nulls"

export const computeRevenue = (revenue: number, booking: Booking): number => {
  return revenue - (booking.feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0)
}

export const computeFees = (
  fees: ReadonlyMap<string, number>,
  booking: Booking,
  valuation: BookingValuationCustom | BookingValuationDefault
): number => {
  const feeArray = Array.from(fees.entries())
    .filter((entry) => entry[0] !== SYNTHETIC_MYSTERY_FEE)
    .map((entry) => entry[1])

  return be(fees.get("Airbnb Host Service Fee"))
}
