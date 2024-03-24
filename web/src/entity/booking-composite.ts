import { Entity, EntityMeta, entityMetaFactory } from "./entity"
import { compareTimeRange } from "../lib/time/time"
import BookingValuation, { BookingValuationContext } from "./booking-valuation"
import Booking, { BookingMeta, HasBookingFields } from "./booking"
import Realty from "./realty"

export default interface BookingComposite extends HasBookingFields, Entity<BookingComposite> {
  readonly kind: "bookingComposite"
  readonly valuation: BookingValuation
  readonly context: BookingValuationContext
  readonly realty: Realty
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
    guestEmail: { name: "Guest Email" },
    startTs: { name: "Start", order: "desc" },
    endTs: { name: "End", order: "desc" },
    range: { name: "Dates", order: "desc", comparator: compareTimeRange },
    status: { name: "Status" },
    guestPaymentCentsImaginary: { name: "Revenue", contentType: "cents" },
    feeCentsByNameAbs: { name: "Fees", contentType: "cents" },
    feeCentsByNameSigned: { name: "Fees", contentType: "cents" },
    valuation: { name: "Valuation" },
    context: { name: "Context" },
    realty: { name: "Property", contentType: "complex" },
    hasFinancials: { name: "Payment Known" },
    revision: { name: "Version", contentType: "numeric" },
    platform: { name: "Platform" },
    notes: { name: "Notes", contentType: "text" },
  },
}))

export const toBookingComposite = (
  {
    booking,
    valuation,
    context,
    realty,
  }: {
    booking: Booking
    valuation: BookingValuation
    context: BookingValuationContext
    realty: Realty
  },
  meta: EntityMeta<BookingComposite>
): BookingComposite => {
  return {
    ...booking,
    meta,
    valuation,
    context,
    realty,
    kind: "bookingComposite",
  }
}

// due to performance concerns, do not make meta optional
export const toBooking = (booking: BookingComposite, meta: EntityMeta<Booking>): Booking => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { valuation, context, ...attributes } = booking
  return {
    ...attributes,
    meta: meta || BookingMeta.create(),
    kind: "booking",
  }
}
