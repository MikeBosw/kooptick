import { BookingValuation as BookingValuationKtg } from "../../../generated/graphql"
import BookingValuation from "../../../entity/booking-valuation"

type BookingValuationFromKtg = Pick<BookingValuationKtg, "id" | "is_default">

export const bookingValuationFromKtg = (b: BookingValuationFromKtg): BookingValuation => {
  return {
    id: b.id,
    isDefault: b.is_default,
  }
}
