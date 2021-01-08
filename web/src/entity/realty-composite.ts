import { Entity, EntityMeta, entityMetaFactory } from "./entity"
import Realty, { RealtyMeta } from "./realty"
import Client from "./client"
import { beOrElse } from "../lib/nulls"

export default interface RealtyComposite
  extends Omit<Realty, "kind" | "meta">,
    Entity<RealtyComposite> {
  readonly kind: "realtyComposite"
  readonly client: Client | undefined
}

export const RealtyCompositeMeta = entityMetaFactory<RealtyComposite>(() => ({
  sort: ["client", "name", "address"],
  kind: "realtyComposite",
  path: "realties",
  words: {
    singular: "property",
    plural: "properties",
  },
  fields: {
    address: { name: "Address" },
    name: { name: "Property" },
    archived: { name: "Archived" },
    customCleaningFeeCents: { name: "Cleaning Fee", contentType: "cents" },
    vendorCleaningFeeCents: { name: "Cleaning Fee", contentType: "cents" },
    client: {
      name: "Owner",
      contentType: "complex",
      comparator: (value1, value2) => {
        if (!value1 || !value2) {
          if (value2) {
            return -1
          }
          if (value1) {
            return 1
          }
          return 0
        }
        return value1.name.localeCompare(value2.name)
      },
    },
  },
}))

export const toRealty = (realty: RealtyComposite, meta?: EntityMeta<Realty>): Realty => {
  const { id, name, address, archived, customCleaningFeeCents, vendorCleaningFeeCents } = realty
  return {
    kind: "realty",
    meta: meta || RealtyMeta.create(),
    id,
    name,
    address,
    archived,
    customCleaningFeeCents,
    vendorCleaningFeeCents,
  }
}

export const toRealtyComposite = (
  realty: Realty,
  client: Client | undefined,
  meta?: EntityMeta<RealtyComposite>
): RealtyComposite => {
  return {
    ...realty,
    kind: "realtyComposite",
    meta: meta || RealtyCompositeMeta.create(),
    client,
  }
}

export const getCleaningFeeCents = (r: Realty | RealtyComposite): number | undefined => {
  return beOrElse(r.customCleaningFeeCents, r.vendorCleaningFeeCents)
}
