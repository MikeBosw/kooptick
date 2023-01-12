import React, { ReactElement, useEffect, useState } from "react"
import { asEntity, Entity, EntityField, EntityMeta, MapToEntity } from "../../entity/entity"
import { KtgResult } from "../../lib/ktg/ktg"
import { CardShell, EmptyShell } from "../wrap"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { useLoadingEffect } from "../../lib/loading/loading-context"
import { EntityFieldViewV3 } from "./entity-field-view-round-3"
import { be } from "../../lib/nulls"
import Arrays from "../../lib/arrays"

Arrays.extend()

export default function EntityViewSingle<T extends Entity<T>, Data, P extends Entity<P> = T>({
  useStream,
  getEntity,
  fields,
  embed,
  squish,
  meta,
  key,
  horizontal,
}: {
  useStream: () => KtgResult<Data>
  getEntity: MapToEntity<T, Data>
  update: (prev: T, next: T) => Promise<void>
  fields: ReadonlyArray<EntityField<T>>
  focus?: EntityField<T>
  meta: EntityMeta<T>
  embed?: boolean
  key?: unknown
  horizontal?: boolean
  squish?: boolean
}): ReactElement {
  const { data, loading } = useStream()
  const [isUpdating] = useState(false)
  const [entity, setEntity] = useState<T>()
  const [entityRendered, setEntityRendered] = useState<readonly (string | ReactElement)[]>()
  useLoadingEffect(`entity-view-single-${meta.kind}-${key}`, { loading })
  useEffect(() => {
    if (!data || entity || entityRendered) {
      return
    }
    const value = be(asEntity(getEntity(data)))
    setEntity(value)
    setEntityRendered(
      fields.map((f) => {
        const render = meta.fields[f].render
        const raw = render && render(value[f], value)
        if (raw === undefined) {
          return `${value[f]}`
        }
        if (typeof raw === "string") {
          return raw
        }
        const rendered = raw.key !== undefined ? raw : `${raw}`
        if (rendered === "[object Object]") {
          return `${value[f]}`
        }
        return rendered
      })
    )
  }, [entity, entityRendered, data])

  const OuterWrapper = embed ? EmptyShell : CardShell
  const InnerWrapper: React.FunctionComponent = horizontal
    ? ({ children }) => <Gh squish={squish}>{children}</Gh>
    : ({ children }) => <Gv spacious={!squish}>{children}</Gv>
  return (
    <OuterWrapper>
      <InnerWrapper>
        {fields.map((field: EntityField<T>, index) => {
          if (
            !entity ||
            entityRendered === undefined ||
            entityRendered[index] === undefined ||
            entityRendered[index] === ""
          ) {
            return undefined
          }
          const rendered = be(entityRendered[index])
          return (
            <Gh left key={`${field}`}>
              <EntityFieldViewV3
                disabled={isUpdating}
                meta={meta.fields[field]}
                value={rendered}
                setValue={(value) => {
                  const copy = { ...entity }
                  copy[field] = value
                  setEntity(entity)
                }}
                valueRendered={rendered}
                setValueRendered={(value) => {
                  if (!entityRendered) {
                    return
                  }
                  setEntityRendered(entityRendered.map((old, i) => (i === index ? value : old)))
                }}
              />
            </Gh>
          )
        })}
      </InnerWrapper>
    </OuterWrapper>
  )
}
