import React, { ReactElement } from "react"
import { Card, CardContent, Grid } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import { Entity, EntityField, EntityMeta, asEntity, MapToEntity } from "../../entity/entity"
import WhenReady from "../when-ready"
import { KtgResult } from "../../lib/ktg/ktg"
import Wrap from "../wrap"
import EntityFieldView from "./entity-field-view"

const useStyles = makeStyles(() => ({
  entityViewSingle: {
    width: "80vw",
    height: "100%",
    textAlign: "left",
  },
  entityViewSingleEmbedded: {
    textAlign: "left",
  },
}))

export default function EntityViewSingle<T extends Entity<T>, Data, P extends Entity<P> = T>({
  useStream,
  getEntity,
  getParent,
  fields,
  embed,
  upsert,
  focus,
}: {
  useStream: () => KtgResult<Data>
  getEntity: MapToEntity<T, Data>
  getParent?: MapToEntity<P, Data>
  upsert: (entity: T) => KtgResult<T>
  fields: ReadonlyArray<EntityField<T>>
  focus?: EntityField<T>
  meta: EntityMeta<T>
  embed?: boolean
}): ReactElement {
  const { data, loading } = useStream()

  const parent = data && getParent && getParent(data)
  const entity = data && asEntity(getEntity(data))

  return (
    <Grid
      container
      direction={"column"}
      justify={"center"}
      alignContent={"center"}
      alignItems={"center"}
      spacing={1}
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
                      entity={entity}
                      field={field}
                      onUpdate={upsert}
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
