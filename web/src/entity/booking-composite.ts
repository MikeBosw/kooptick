import { Entity, EntityMeta, entityMetaFactory } from "./entity"
import { compareTimeRange } from "../lib/time/time"
import BookingValuation, { BookingValuationContext } from "./booking-valuation"
import Booking, { BookingMeta, HasBookingFields } from "./booking"

export default interface BookingComposite extends HasBookingFields, Entity<BookingComposite> {
  readonly kind: "bookingComposite"
  readonly valuation: BookingValuation
  readonly context: BookingValuationContext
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
    bookingCostCents: { name: "Revenue", contentType: "cents" },
    feeCentsByName: { name: "Fees", contentType: "cents" },
    valuation: { name: "Valuation" },
    context: { name: "Context" },
    realty: { name: "Property", contentType: "complex" },
  },
}))

export const asBookingComposite = (
  {
    booking,
    valuation,
    context,
  }: { booking: Booking; valuation: BookingValuation; context: BookingValuationContext },
  meta: EntityMeta<BookingComposite>
): BookingComposite => {
  return {
    ...booking,
    meta,
    valuation,
    context,
    kind: "bookingComposite",
  }
}

export const asBooking = (booking: BookingComposite, meta?: EntityMeta<Booking>): Booking => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { valuation, context, ...attributes } = booking
  return {
    ...attributes,
    meta: meta || BookingMeta.create(),
    kind: "booking",
  }
}
