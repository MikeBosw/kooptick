import { Entity, entityMetaFactory } from "./entity"
import { compareTimeRange, TimeRange } from "../lib/time/time"

/**
 * Hostfully gives us a total and a subTotal for each booking. There is no way to get from total to
 * subTotal using the fees they give us. And we only care about the subTotal, apparently. In order
 * to make the (booking_cost - fees) math add up, we insert a synthetic mystery fee that gets us
 * from total to subtotal.
 */
export const SYNTHETIC_MYSTERY_FEE = "SYNTHETIC_MYSTERY_FEE"
export const AIRBNB_HOST_SERVICE_FEE = "Airbnb Host Service Fee"
export const REQUIRED_FEES: readonly string[] = [AIRBNB_HOST_SERVICE_FEE]

export interface HasBookingFields {
  readonly id: string
  readonly startTs: number
  readonly endTs: number
  readonly range: TimeRange
  readonly status: string
  readonly bookingCostCents: number
  readonly feeCentsByName: ReadonlyMap<string, number>
  readonly guest: string
  readonly hasFinancials: boolean
}

export default interface Booking extends HasBookingFields, Entity<Booking> {
  readonly kind: "booking"
  readonly id: string
  readonly startTs: number
  readonly endTs: number
  readonly range: TimeRange
  readonly status: string
  readonly bookingCostCents: number
  readonly feeCentsByName: ReadonlyMap<string, number>
  readonly guest: string
  readonly hasFinancials: boolean
}

export const BookingMeta = entityMetaFactory<Booking>(() => ({
  sort: ["range"],
  kind: "booking",
  words: {
    singular: "booking",
    plural: "bookings",
  },
  fields: {
    name: { name: "Name" },
    guest: { name: "Guest" },
    startTs: { name: "Start", order: "desc" },
    endTs: { name: "End", order: "desc" },
    range: { name: "Dates", order: "desc", comparator: compareTimeRange },
    status: { name: "Status" },
    bookingCostCents: { name: "Revenue", contentType: "cents" },
    feeCentsByName: { name: "Fees", contentType: "cents" },
    hasFinancials: { name: "Payment Known" },
  },
}))

export const isCancellation = (booking: HasBookingFields): boolean =>
  !booking.hasFinancials || booking.status.toLowerCase().startsWith("cancel")
