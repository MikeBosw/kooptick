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
  readonly name: string
  readonly render?: (value: T[K]) => ReactElement | string
}

export type EntityFields<T extends EntityBase> = {
  readonly [key in EntityField<T>]: FieldMeta<T, key>
}

export type EntityMetaAny = EntityMeta<Entity<EntityBase>>

export type EntityMeta<T extends EntityBase> = {
  readonly fields: EntityFields<T>
  readonly kind: EntityType
  readonly words: {
    readonly singular?: string
    readonly plural: string
  }
  readonly path?: string
}

export type EntityType = "invoiceComposite" | "realty" | "booking" | "activity" | "client"

export type MissingEntity = EntityType

export const EntityWords: {
  readonly [k in EntityType]: { readonly singular: string; readonly plural: string; path: string }
} = {
  invoiceComposite: { singular: "invoice", plural: "invoices", path: "invoices" },
  realty: { singular: "property", plural: "properties", path: "realties" },
  booking: { singular: "booking", plural: "bookings", path: "bookings" },
  client: { singular: "client", plural: "clients", path: "clients" },
  activity: { singular: "activity", plural: "activities", path: "activities" },
}

export const isEntityType = (entity: unknown): EntityType | undefined => {
  if (entity === "invoice" || entity === "realty" || entity == "booking") {
    return entity as EntityType
  }
  return undefined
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
