import {
  BookingValuation as BookingValuationKtg,
  InitBookingValuationsQuery,
} from "../../../generated/graphql"
import BookingValuation, {
  BookingFeeInit,
  createBookingFee,
} from "../../../entity/booking-valuation"
import { reifyBookingValuation } from "../../invoice/booking-computation"
import { memoized } from "../cache/cache"

type BookingValuationFromKtg = Pick<
  BookingValuationKtg,
  | "id"
  | "is_default"
  | "field_names"
  | "named_fee_formulas"
  | "net_income_formula"
  | "isPlaceholder"
> & { revision?: number } & {
  booking_valuation_revisions_aggregate?: InitBookingValuationsQuery["booking_valuation"][0]["booking_valuation_revisions_aggregate"]
}

const bookingValuationFromKtgImpl = ({
  booking: b,
  validation,
}: {
  booking: BookingValuationFromKtg
  validation: "validate" | "skipValidation"
}): BookingValuation => {
  return reifyBookingValuation(
    b.is_default,
    b.id,
    b.net_income_formula,
    b.named_fee_formulas.map((f: BookingFeeInit) => createBookingFee(f)),
    validation,
    b.isPlaceholder ? "placeholder" : "non-placeholder"
  )
}

const bookingValuationFromKtgMemoized = memoized(
  bookingValuationFromKtgImpl,
  "bookingValuationFromKtg",
  (input) => ({
    id: `${input.booking.id}-${input.validation}`,
    revision:
      input.booking.revision ??
      input.booking.booking_valuation_revisions_aggregate?.aggregate?.max?.revision,
  })
)

export const bookingValuationFromKtg = (
  booking: BookingValuationFromKtg,
  validation: "validate" | "skipValidation"
): BookingValuation => {
  return bookingValuationFromKtgMemoized({ booking, validation })
}
