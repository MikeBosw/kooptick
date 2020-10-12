import Address from "./address"
import { Entity, EntityMeta } from "./entity"

export default interface Realty extends Entity<Realty> {
  readonly kind: "realty"
  readonly id: string
  readonly name: string
  readonly address: Address
}

export const RealtyMeta: EntityMeta<Realty> = {
  sort: ["name"],
  kind: "realty",
  path: "realties",
  words: {
    singular: "property",
    plural: "properties",
  },
  fields: {
    address: { name: "Address" },
    name: { name: "Name" },
  },
}
