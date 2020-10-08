import Address from "./address"
import { Entity, EntityMeta } from "./entity-type"

export default interface Realty extends Entity<Realty> {
  readonly kind: "realty"
  readonly id: string
  readonly name: string
  readonly address: Address
}

export const RealtyMeta: EntityMeta<Realty> = {
  address: { name: "Address" },
  name: { name: "Name" },
}
