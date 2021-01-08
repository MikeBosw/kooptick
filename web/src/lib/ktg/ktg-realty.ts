import Realty, { RealtyMeta } from "../../entity/realty"
import { KooptianRealties } from "../data/realty-ops"
import { MissingEntity } from "../../entity/entity"
import Booking from "../../entity/booking"
import Arrays from "../arrays"
import RealtyComposite, {
  RealtyCompositeMeta,
  toRealtyComposite,
} from "../../entity/realty-composite"

Arrays.extend()

export const getRealty = (
  data: KooptianRealties,
  id: string
): RealtyComposite | MissingEntity<RealtyComposite> => {
  return (
    data.realties.map((r) => toRealtyComposite(r.realty, r.client)).find((r) => r.id === id) ||
    RealtyCompositeMeta.missing()
  )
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
  return data.realties.map((r) => toRealtyComposite(r.realty, r.client, meta))
}
