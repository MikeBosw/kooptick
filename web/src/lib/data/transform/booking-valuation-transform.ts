import { BookingValuation as BookingValuationKtg } from "../../../generated/graphql"
import BookingValuationCustom, { BookingValuationDefault } from "../../../entity/booking-valuation"
import {
  createBookingValuation,
  DEFAULT_BOOKING_VALUATION,
} from "../../invoice/booking-computation"

type BookingValuationFromKtg = Pick<
  BookingValuationKtg,
  "id" | "is_default" | "field_names" | "named_fee_formulas" | "net_income_formula"
>

export const bookingValuationFromKtg = (
  b: BookingValuationFromKtg,
  validation: "validate" | "skipValidation"
): BookingValuationCustom | BookingValuationDefault => {
  if (b.is_default) {
    return DEFAULT_BOOKING_VALUATION
  }
  return createBookingValuation(
    b.id,
    b.field_names,
    b.net_income_formula,
    b.named_fee_formulas,
    validation
  )
}
