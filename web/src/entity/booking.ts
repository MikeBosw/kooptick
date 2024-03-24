import { Entity, entityMetaFactory } from "./entity"
import { compareTimeRange, TimeRange } from "../lib/time/time"

/**
 * Hostfully gives us a total and a subTotal for each booking. I don't know a reliable way to get
 * from total to subTotal using the fees they give us. And we only care about the subTotal,
 * apparently - which is to say, the subTotal is how much the guest actually paid before Airbnb
 * and cleaning fees. In order to make the payout math add up without throwing out data (garbage
 * though that data may be), we insert a synthetic mystery fee that gets us from whatever "total"
 * refers to to what they call "subtotal."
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
  /** See SYNTHETIC_MYSTERY_FEE comments. */
  readonly guestPaymentCentsImaginary: number
  // legacy value used by formulas version <= 9
  readonly feeCentsByNameAbs: ReadonlyMap<string, number>
  // new value used by formulas version >= 10
  readonly feeCentsByNameSigned: ReadonlyMap<string, number>
  readonly guest: string
  readonly guestEmail: string | null
  readonly hasFinancials: boolean
  readonly platform: string
  readonly notes?: string
  readonly revision?: number
}

export default interface Booking extends HasBookingFields, Entity<Booking> {
  readonly kind: "booking"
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
    guestEmail: { name: "Guest Email" },
    startTs: { name: "Start", order: "desc" },
    endTs: { name: "End", order: "desc" },
    range: { name: "Dates", order: "desc", comparator: compareTimeRange },
    status: { name: "Status" },
    notes: { name: "Notes", contentType: "text" },
    guestPaymentCentsImaginary: { name: "Revenue", contentType: "cents" },
    feeCentsByNameSigned: { name: "Fees", contentType: "cents" },
    feeCentsByNameAbs: { name: "Fees", contentType: "cents" },
    hasFinancials: { name: "Payment Known" },
    revision: { name: "Version" },
    platform: { name: "Platform" },
  },
}))

export const isCancellation = (booking: HasBookingFields): boolean =>
  !booking.hasFinancials || booking.status.toLowerCase().indexOf("cancel") >= 0

export const isCancellationBelowV5 = (booking: HasBookingFields): boolean =>
  !booking.hasFinancials || booking.status.toLowerCase().startsWith("cancel")
