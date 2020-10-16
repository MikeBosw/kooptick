import Realty, { RealtyMeta } from "../../entity/realty"
import { KooptianRealties } from "../data/realty-ops"
import { missing, MissingEntity } from "../../entity/entity"
import Booking from "../../entity/booking"
import Arrays from "../arrays"

Arrays.extend()

export const getRealty = (data: KooptianRealties, id: string): Realty | MissingEntity<Realty> => {
  return data.realties.map((r) => r.realty).find((r) => r.id === id) || missing(RealtyMeta)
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

export const getRealties = (data: KooptianRealties): ReadonlyArray<Realty> | undefined => {
  return data.realties.map((r) => r.realty)
}
