import Realty, { RealtyMeta } from "../../entity/realty"
import { KooptianRealties } from "../data/realty-ops"
import { MissingEntity } from "../../entity/entity"
import Booking from "../../entity/booking"
import Arrays from "../arrays"
import RealtyComposite, { RealtyCompositeMeta } from "../../entity/realty-composite"

Arrays.extend()

export const getRealty = (data: KooptianRealties, id: string): Realty | MissingEntity<Realty> => {
  return data.realties.map((r) => r.realty).find((r) => r.id === id) || RealtyMeta.missing()
}

export const getBookings = (
  data: KooptianRealties,
  realtyId: string
): ReadonlyArray<Booking> | undefined => {
  return data.realties
    .filter((r) => r.realty.id === realtyId)
    .map((r) => r.bookings)
    .first()
}

export const getRealties = (data: KooptianRealties): ReadonlyArray<RealtyComposite> | undefined => {
  const meta = RealtyCompositeMeta.create()
  return data.realties.map((r) => ({
    ...r.realty,
    client: r.client,
    kind: "realtyComposite",
    meta,
  }))
}
