import { ReactElement } from "react"

interface EntityBase {
  readonly id: string | number
  readonly kind: EntityType
}

export interface Entity<T extends EntityBase> extends EntityBase {
  readonly meta: EntityMeta<T>
}

export type EntityField<T extends EntityBase> = keyof Omit<Omit<Omit<T, "kind">, "meta">, "id">

export type FieldMeta<T extends EntityBase, K extends EntityField<T>> = {
  name: string
  render?: (value: T[K]) => ReactElement | string
}

export type EntityMeta<T extends EntityBase> = {
  readonly [key in EntityField<T>]: FieldMeta<T, key> | undefined
}

export type EntityType = "invoice" | "realty" | "booking" | "client"

export type MissingEntity = EntityType

export const EntityWords: {
  readonly [k in EntityType]: { readonly singular: string; readonly plural: string; path: string }
} = {
  invoice: { singular: "invoice", plural: "invoices", path: "invoices" },
  realty: { singular: "property", plural: "properties", path: "realties" },
  booking: { singular: "booking", plural: "bookings", path: "bookings" },
  client: { singular: "client", plural: "clients", path: "clients" },
}

export const isEntityType = (entity: unknown): EntityType | undefined => {
  if (entity === "invoice" || entity === "realty" || entity == "booking") {
    return entity as EntityType
  }
  return undefined
}
