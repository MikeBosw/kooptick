import { Entity, EntityMeta, entityMetaFactory } from "./entity"
import { compareTimeRange, TimeRange } from "../lib/time/time"
import BookingValuation from "./booking-valuation"
import Booking, { HasBookingFields } from "./booking"

export default interface BookingComposite extends HasBookingFields, Entity<BookingComposite> {
  readonly kind: "bookingComposite"
  readonly id: string
  readonly startTs: number
  readonly endTs: number
  readonly range: TimeRange
  readonly status: string
  readonly bookingCostCents: number
  readonly feeCentsByName: ReadonlyMap<string, number>
  readonly guest: string
  readonly valuation: BookingValuation
}

export const BookingCompositeMeta = entityMetaFactory<BookingComposite>(() => ({
  sort: ["range"],
  kind: "bookingComposite",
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
    bookingCostCents: { name: "Revenue", contentType: "dollars" },
    feeCentsByName: { name: "Fees", contentType: "dollars" },
    valuation: { name: "Valuation" },
  },
}))

export const asBookingComposite = (
  { booking, valuation }: { booking: Booking; valuation: BookingValuation },
  meta: EntityMeta<BookingComposite>
): BookingComposite => {
  return {
    ...booking,
    meta,
    valuation: valuation,
    kind: "bookingComposite",
  }
}
