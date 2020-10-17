import React, { ReactElement, useState } from "react"
import { Card, CardContent, Grid } from "@material-ui/core"
import { asEntity, Entity, EntityField, EntityMeta, MapToEntity } from "../../entity/entity"
import WhenReady from "../when-ready"
import { KtgResult } from "../../lib/ktg/ktg"
import Wrap from "../wrap"
import EntityFieldView from "./entity-field-view"

export default function EntityViewSingle<T extends Entity<T>, Data, P extends Entity<P> = T>({
  useStream,
  getEntity,
  fields,
  embed,
  update,
  focus,
}: {
  useStream: () => KtgResult<Data>
  getEntity: MapToEntity<T, Data>
  update: (prev: T, next: T) => Promise<void>
  fields: ReadonlyArray<EntityField<T>>
  focus?: EntityField<T>
  meta: EntityMeta<T>
  embed?: boolean
}): ReactElement {
  const { data, loading } = useStream()
  const [isUpdating, setIsUpdating] = useState(false)

  const entity = data && asEntity(getEntity(data))

  return (
    <Grid
      container
      direction={"column"}
      justify={"center"}
      alignContent={"center"}
      alignItems={"center"}
      spacing={0}
    >
      <Grid item>
        <WhenReady loading={loading}>
          <Wrap
            when={!embed}
            wrapper={({ children }) => (
              <Card>
                <CardContent>{children}</CardContent>
              </Card>
            )}
          >
            <Grid
              container
              direction={"column"}
              justify={"center"}
              alignContent={"center"}
              alignItems={"center"}
              spacing={2}
            >
              <Grid item>
                <div style={{ minWidth: "50vw" }} />
              </Grid>
              {fields.map((field: EntityField<T>) => {
                if (!entity) {
                  return undefined
                }
                return (
                  <Grid item key={`${field}`}>
                    <EntityFieldView
                      disabled={isUpdating}
                      entity={entity}
                      field={field}
                      onUpdate={(prev, next) => {
                        setIsUpdating(true)
                        update(prev, next).finally(() => setIsUpdating(false))
                      }}
                      focus={field === focus}
                    />
                  </Grid>
                )
              })}
            </Grid>
          </Wrap>
        </WhenReady>
      </Grid>
    </Grid>
  )
}
