import BookingValuation from "./booking-valuation"

export default interface Invoice {
  readonly id: string
  readonly archived: boolean
  readonly name: string
  readonly defaultBookingValuation: BookingValuation | undefined
}
