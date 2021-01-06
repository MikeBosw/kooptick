import { BookingValuation as BookingValuationKtg } from "../../../generated/graphql"
import BookingValuation, {
  BookingFeeInit,
  createBookingFee,
} from "../../../entity/booking-valuation"
import { createBookingValuation } from "../../invoice/booking-computation"

type BookingValuationFromKtg = Pick<
  BookingValuationKtg,
  | "id"
  | "is_default"
  | "field_names"
  | "named_fee_formulas"
  | "net_income_formula"
  | "isPlaceholder"
>

export const bookingValuationFromKtg = (
  b: BookingValuationFromKtg,
  validation: "validate" | "skipValidation"
): BookingValuation => {
  return createBookingValuation(
    b.is_default,
    b.id,
    b.net_income_formula,
    b.named_fee_formulas.map((f: BookingFeeInit) => createBookingFee(f)),
    validation,
    b.isPlaceholder ? "placeholder" : "non-placeholder"
  )
}
