import React, { ReactElement, useEffect, useState } from "react"
import { Card, CardContent } from "@material-ui/core"
import { asEntity, Entity, EntityField, EntityMeta, MapToEntity } from "../../entity/entity"
import { KtgResult } from "../../lib/ktg/ktg"
import Wrap from "../wrap"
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
  const [isUpdating, setIsUpdating] = useState(false)
  const [entity, setEntity] = useState<T>()
  const [entityRendered, setEntityRendered] = useState<readonly string[]>()
  useLoadingEffect(`entity-view-single-${meta.kind}-${key}`, loading, [loading])
  useEffect(() => {
    if (!data || entity || entityRendered) {
      return
    }
    const value = be(asEntity(getEntity(data)))
    setEntity(value)
    setEntityRendered(
      fields.map((f) => {
        const render = meta.fields[f].render
        return `${(render && render(value[f], value)) || value[f]}`
      })
    )
  }, [entity, entityRendered, data])

  return (
    <Wrap
      when={!embed}
      wrapper={({ children }) => (
        <Card>
          <CardContent>{children}</CardContent>
        </Card>
      )}
    >
      <Wrap
        wrapper={({ children }) =>
          horizontal ? (
            <Gh squish={!!squish}>{children}</Gh>
          ) : squish ? (
            <Gv>{children}</Gv>
          ) : (
            <Gv spacious>{children}</Gv>
          )
        }
      >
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
                valueRendered={`${rendered}`}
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
      </Wrap>
    </Wrap>
  )
}
