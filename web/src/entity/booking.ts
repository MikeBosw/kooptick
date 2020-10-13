import { Entity, EntityMeta } from "./entity"

/**
 * Hostfully gives us a total and a subTotal for each booking. There is no way to get from total to
 * subTotal using the fees they give us. And we only care about the subTotal, apparently. In order
 * to make the (revenue - fees) math add up, we insert a synthetic mystery fee that gets us from
 * total to subtotal.
 */
export const SYNTHETIC_MYSTERY_FEE = "SYNTHETIC_MYSTERY_FEE"

export default interface Booking extends Entity<Booking> {
  readonly kind: "booking"
  readonly id: string
  readonly startTs: number
  readonly endTs: number
  readonly status: string
  readonly revenueCents: number
  readonly feeCentsByName: ReadonlyMap<string, number>
  readonly guest: string
}

export const BookingMeta: EntityMeta<Booking> = {
  sort: ["startTs"],
  kind: "booking",
  words: {
    plural: "bookings",
  },
  fields: {
    name: { name: "Name" },
    guest: { name: "Guest" },
    startTs: { name: "Start", order: "desc" },
    endTs: { name: "End", order: "desc" },
    status: { name: "Status" },
    revenueCents: { name: "Revenue" },
    feeCentsByName: { name: "Fees" },
  },
}
