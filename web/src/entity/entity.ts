import { ReactElement } from "react"

interface EntityBase {
  readonly id: string | number
  readonly kind: EntityType
  readonly name: string
  readonly missing?: false | undefined
}

export interface Entity<T extends EntityBase> extends EntityBase {
  readonly meta: EntityMeta<T>
}

export type EntityField<T extends EntityBase> = keyof Omit<T, "kind" | "meta" | "id" | "missing">

export function asField<T extends Entity<T>, K extends keyof T>(e: T, k: K): EntityField<T> {
  if (k === "id" || k === "kind" || k === "meta") {
    throw new Error(`${k} is not a regular entity field (can't be id, kind, or meta)`)
  }
  return (k as unknown) as EntityField<T>
}
export type FieldMeta<T extends EntityBase, K extends EntityField<T>> = {
  readonly name: string
  readonly order?: "asc" | "desc"
  readonly render?: (value: T[K]) => ReactElement | string
  readonly modifiable?: boolean
  // readonly field: K
}

export type EntityFields<T extends EntityBase> = {
  readonly [key in EntityField<T>]: FieldMeta<T, key>
}

export type EntityMeta<T extends EntityBase> = {
  readonly fields: EntityFields<T>
  readonly sort: EntityField<T>[]
  readonly kind: EntityType
  readonly words: {
    readonly singular?: string
    readonly plural: string
  }
  readonly path?: string
}

export type EntityType = "invoiceComposite" | "realty" | "booking" | "activity" | "client"

export type MissingEntity<T extends Entity<T>> = EntityMeta<T> & { missing: true }

export const EntityWords: {
  readonly [k in EntityType]: { readonly singular: string; readonly plural: string; path: string }
} = {
  invoiceComposite: { singular: "invoice", plural: "invoices", path: "invoices" },
  realty: { singular: "property", plural: "properties", path: "realties" },
  booking: { singular: "booking", plural: "bookings", path: "bookings" },
  client: { singular: "client", plural: "clients", path: "clients" },
  activity: { singular: "activity", plural: "activities", path: "activities" },
}

export const asEntity = <T extends Entity<T>>(
  entity: Entity<T> | MissingEntity<T>
): T | undefined => {
  if (asMissing(entity)) {
    return undefined
  }
  return entity as T
}

export const asMissing = <T extends Entity<T>>(
  entity: Entity<T> | MissingEntity<T>
): MissingEntity<T> | undefined => {
  if (!entity.missing) {
    return undefined
  }
  return entity as MissingEntity<T>
}

export const missing = <T extends Entity<T>>(meta: EntityMeta<T>): MissingEntity<T> => {
  return { ...meta, missing: true }
}

export class EntityMetaBuilder<T extends Entity<T>> {
  private meta: EntityMeta<T>

  private constructor(meta: EntityMeta<T>) {
    this.meta = meta
  }

  static of<T extends Entity<T>>(meta: EntityMeta<T>): EntityMetaBuilder<T> {
    return new EntityMetaBuilder(meta)
  }

  withRender<K extends EntityField<T>>(
    key: K,
    render: (value: T[K]) => ReactElement | string
  ): EntityMetaBuilder<T> {
    const fieldMetaOld: FieldMeta<T, K> = this.meta.fields[key]
    const fieldMetaNew: FieldMeta<T, K> = { ...fieldMetaOld, render }
    this.meta = EntityMetaBuilder.withFieldMeta(this.meta, key, fieldMetaNew)
    return this
  }

  build(): EntityMeta<T> {
    return this.meta
  }

  private static withFieldMeta<T extends Entity<T>, K extends EntityField<T>>(
    meta: EntityMeta<T>,
    key: K,
    fieldMetaNew: FieldMeta<T, K>
  ) {
    type EntityFieldsMutable<T extends EntityBase> = {
      [key in EntityField<T>]: FieldMeta<T, key>
    }
    type EntityMetaMutable<T extends EntityBase> = Omit<EntityMeta<T>, "fields"> & {
      readonly fields: EntityFieldsMutable<T>
    }
    const newMeta: EntityMetaMutable<T> = { ...meta }
    newMeta.fields[key] = fieldMetaNew
    return newMeta
  }
}

export const meta = <T extends Entity<T>>(meta: EntityMeta<T>): EntityMetaBuilder<T> => {
  return EntityMetaBuilder.of(meta)
}

export type MapToEntity<T extends Entity<T>, D> = (data: D) => Entity<T> | MissingEntity<T>
