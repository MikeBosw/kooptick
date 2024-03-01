import Address from "./address"
import { Entity, entityMetaFactory } from "./entity"

export default interface Realty extends Entity<Realty> {
  readonly kind: "realty"
  readonly id: string
  readonly name: string
  readonly address: Address
  readonly archived: boolean
  readonly vendorCleaningFeeCents: number | undefined
  readonly customCleaningFeeCents: number | undefined
}

export type RealtyLite = Realty & { readonly clientId: string }

export const RealtyMeta = entityMetaFactory<Realty>(() => ({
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
    archived: { name: "Archived" },
    customCleaningFeeCents: { name: "Cleaning Fee", contentType: "cents" },
    vendorCleaningFeeCents: { name: "Cleaning Fee", contentType: "cents" },
  },
}))
