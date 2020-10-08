interface EntityBase {
  readonly id: string | number
  readonly kind: EntityType
}

export interface Entity<T extends EntityBase> extends EntityBase {
  readonly meta: EntityMeta<T>
}

export type EntityField<T extends EntityBase> = keyof Omit<Omit<Omit<T, "kind">, "meta">, "id">

export type EntityMeta<T extends EntityBase, S = string | undefined> = {
  readonly [key in EntityField<T>]: S
}

export type EntityType = "invoice" | "realty" | "booking"

export type MissingEntity = EntityType

export const EntityWords: {
  readonly [k in EntityType]: { readonly singular: string; readonly plural: string; path: string }
} = {
  invoice: { singular: "invoice", plural: "invoices", path: "invoices" },
  realty: { singular: "property", plural: "properties", path: "realties" },
  booking: { singular: "booking", plural: "bookings", path: "bookings" },
}

export const isEntityType = (entity: unknown): EntityType | undefined => {
  if (entity === "invoice" || entity === "realty" || entity == "booking") {
    return entity as EntityType
  }
  return undefined
}
