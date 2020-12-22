import React, { ReactElement, useState } from "react"
import { Card, CardContent } from "@material-ui/core"
import { asEntity, Entity, EntityField, EntityMeta, MapToEntity } from "../../entity/entity"
import { KtgResult } from "../../lib/ktg/ktg"
import Wrap from "../wrap"
import EntityFieldView from "./entity-field-view"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { useLoadingEffect } from "../../lib/loading/loading-context"

export default function EntityViewSingle<T extends Entity<T>, Data, P extends Entity<P> = T>({
  useStream,
  getEntity,
  fields,
  embed,
  squish,
  update,
  focus,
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
  const [fieldThatShouldGetFocusAfterSave, setFieldThatShouldGetFocusAfterSave] = useState<
    EntityField<T>
  >()
  useLoadingEffect(`entity-view-single-${meta.kind}-${key}`, loading, [loading])

  const entity = data && asEntity(getEntity(data))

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
        {fields.map((field: EntityField<T>) => {
          if (!entity) {
            return undefined
          }
          return (
            <Gh key={`${field}`}>
              <EntityFieldView
                disabled={isUpdating}
                entity={entity}
                field={field}
                squish={horizontal || squish}
                onUpdate={(prev, next) => {
                  setFieldThatShouldGetFocusAfterSave(field)
                  setIsUpdating(true)
                  update(prev, next).finally(() => {
                    setIsUpdating(false)
                  })
                }}
                // TODO: we have to do better than relying on autofocus, this will be bug-prone
                focus={focus === field || fieldThatShouldGetFocusAfterSave === field}
                onBlur={() => {
                  if (fieldThatShouldGetFocusAfterSave === field) {
                    setFieldThatShouldGetFocusAfterSave(undefined)
                  }
                }}
              />
            </Gh>
          )
        })}
      </Wrap>
    </Wrap>
  )
}
