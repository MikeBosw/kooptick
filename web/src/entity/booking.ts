import { Entity, EntityMeta } from "./entity-type"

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
}

export const BookingMeta: EntityMeta<Booking> = {
  startTs: { name: "Start", render: (t: number): string => new Date(t).toLocaleDateString() },
  endTs: { name: "End", render: (t: number): string => new Date(t).toLocaleDateString() },
  status: { name: "Status" },
  revenueCents: { name: "Revenue" },
  feeCentsByName: undefined,
}
