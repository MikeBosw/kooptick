import { Entity, EntityMeta } from "./entity"
import { compareTimeRange, TimeRange } from "../lib/time/time"
import BookingValuation from "./booking-valuation"

export default interface BookingComposite extends Entity<BookingComposite> {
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

export const BookingCompositeMeta: EntityMeta<BookingComposite> = {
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
    bookingCostCents: { name: "REDO DIS" },
    feeCentsByName: { name: "Fees" },
    valuation: { name: "Valuation" },
  },
}
