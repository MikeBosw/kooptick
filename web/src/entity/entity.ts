import { ReactElement, ReactNode } from "react"

interface EntityBase {
  readonly id: string
  readonly kind: EntityType
  readonly name: string
  readonly missing?: false | undefined
  readonly blob?: unknown
}

export interface Entity<T extends EntityBase> extends EntityBase {
  readonly meta: EntityMeta<T>
}

export type EntityField<T extends EntityBase> = keyof Omit<
  T,
  "kind" | "meta" | "id" | "missing" | "blob"
> &
  string

export function asField<T extends Entity<T>, K extends keyof T>(e: T, k: K): EntityField<T> {
  if (k === "id" || k === "kind" || k === "meta") {
    throw new Error(`${k} is not a regular entity field (can't be id, kind, or meta)`)
  }
  return (k as unknown) as EntityField<T>
}

export type EntityHeaderRendering = { value: ReactNode; display: { align: "left" | "right" } }

export type FieldMeta<T extends EntityBase, K extends EntityField<T>> = {
  readonly name: string
  readonly order?: "asc" | "desc"
  readonly render?: <C = T>(value: T[K], entity: T, entityState?: C) => ReactElement | string
  readonly header?: () => EntityHeaderRendering
  readonly modifiable?: boolean
  readonly comparator?: (value1: T[K], value2: T[K]) => number
  readonly contentType?: "numeric" | "cents" | "text" | "timestamp" | "complex"
  readonly contentFormat?: "plain" | "percentage"
  readonly suggestedValue?: T[K]
  // readonly field: K
}

export type EntityFields<T extends EntityBase> = {
  readonly [key in EntityField<T>]: FieldMeta<T, key>
}

// sometimes the entity updates and the rendering of entity updates should be out of sync because
// the user types letters in one at a time rather than entering whole complete values.
export type EntityRendered<T extends EntityBase> = {
  readonly [key in EntityField<T>]?: string
}

export type EntityMeta<T extends EntityBase> = {
  readonly fields: EntityFields<T>
  readonly sort: EntityField<T>[]
  readonly kind: EntityType
  readonly words: {
    readonly singular: string
    readonly plural: string
  }
  readonly path?: string
  readonly getKey?: (entity: T) => string
}

export type EntityType =
  | "invoiceComposite"
  | "invoiceStub"
  | "realty"
  | "realtyComposite"
  | "booking"
  | "activityBase"
  | "activityComposite"
  | "client"
  | "bookingComposite"

export type MissingEntity<T extends Entity<T>> = EntityMeta<T> & { missing: true }

export const EntityWords: {
  readonly [k in EntityType]: { readonly singular: string; readonly plural: string; path: string }
} = {
  invoiceComposite: { singular: "invoice", plural: "invoices", path: "invoices" },
  invoiceStub: { singular: "invoice", plural: "invoices", path: "invoices" },
  realty: { singular: "property", plural: "properties", path: "realties" },
  realtyComposite: { singular: "property", plural: "properties", path: "realties" },
  booking: { singular: "booking", plural: "bookings", path: "bookings" },
  client: { singular: "client", plural: "clients", path: "clients" },
  activityBase: { singular: "activity", plural: "activities", path: "activities" },
  activityComposite: { singular: "activity", plural: "activities", path: "activities" },
  bookingComposite: { singular: "booking", plural: "bookings", path: "bookings" },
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

export class EntityMetaBuilder<T extends Entity<T>> {
  private meta: EntityMeta<T>

  private constructor(meta: EntityMeta<T>) {
    this.meta = meta
  }

  static of<T extends Entity<T>>(meta: EntityMeta<T>): EntityMetaBuilder<T> {
    const copy = { ...meta }
    if (copy === meta) {
      throw new Error("something went wrong")
    }
    return new EntityMetaBuilder(copy)
  }

  withRender<K extends EntityField<T>>(
    key: K,
    render: (value: T[K], entity: T, state?: unknown) => ReactElement | string
  ): EntityMetaBuilder<T> {
    const fieldMetaOld: FieldMeta<T, K> = this.meta.fields[key]
    const fieldMetaNew: FieldMeta<T, K> = { ...fieldMetaOld, render }
    this.meta = EntityMetaBuilder.withFieldMeta(this.meta, key, fieldMetaNew)
    return this
  }

  withHeader<K extends EntityField<T>>(
    key: K,
    header: () => EntityHeaderRendering
  ): EntityMetaBuilder<T> {
    const fieldMetaOld: FieldMeta<T, K> = this.meta.fields[key]
    const fieldMetaNew: FieldMeta<T, K> = { ...fieldMetaOld, header }
    this.meta = EntityMetaBuilder.withFieldMeta(this.meta, key, fieldMetaNew)
    return this
  }

  withKey(getKey: (entity: T) => string): EntityMetaBuilder<T> {
    this.meta = { ...this.meta, getKey }
    return this
  }

  withSortOrder(fields: EntityField<T>[]): EntityMetaBuilder<T> {
    this.meta = { ...this.meta, sort: fields }
    return this
  }

  build(): EntityMeta<T> {
    return { ...this.meta }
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

export type EntityComparators<T extends Entity<T>, K extends keyof T = keyof T> = {
  readonly [k in K]?: (value1: T[K], value2: T[K]) => number
}

export const comparators = <T extends Entity<T>, K extends keyof T = keyof T>(
  meta: EntityMeta<T>
): EntityComparators<T, K> => {
  const sortable: K[] = (meta.sort as unknown) as K[]
  const result: { [k in K]?: (value1: T[K], value2: T[K]) => number } = {}
  sortable.forEach((k) => {
    const field = (k as unknown) as EntityField<T>
    if (!meta.fields[field].comparator) {
      return
    }
    result[k] = (meta.fields[field].comparator as unknown) as (value1: T[K], value2: T[K]) => number
  })
  return result
}

export type MapToEntities<T extends Entity<T>, D> = (data: D) => ReadonlyArray<T> | undefined

export interface EntityMetaFactory<T extends Entity<T>> {
  readonly create: () => EntityMeta<T>
  readonly builder: () => EntityMetaBuilder<T>
  readonly missing: () => MissingEntity<T>
}

export const entityMetaFactory = <T extends Entity<T>>(
  create: () => EntityMeta<T>
): EntityMetaFactory<T> => {
  const present = create()
  const empty: MissingEntity<T> = { ...create(), missing: true }
  return {
    create: () => present,
    builder: () => EntityMetaBuilder.of(create()),
    missing: () => empty,
  }
}
