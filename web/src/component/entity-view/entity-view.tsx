import React, { ReactElement } from "react"
import { BasicColumn, BasicTable } from "../basic-table/basic-table"
import { Card, CardContent, Grid, Typography } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import { useViewEntity } from "../../lib/route/route"
import {
  Entity,
  EntityField,
  EntityMeta,
  EntityWords,
  isEntityType,
  MissingEntity,
} from "../../entity/entity"
import WhenReady from "../when-ready"
import { KtgStream } from "../../lib/ktg/ktg"

const useStyles = makeStyles(() => ({
  entityView: {
    width: "80vw",
    height: "75vh",
    textAlign: "left",
  },
}))

export function EntityTable<T extends Entity<T>, P extends Entity<P> = T>({
  entities,
  fields,
  meta,
  parent,
}: {
  entities?: ReadonlyArray<T>
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  parent: Entity<P> | MissingEntity | false
}): ReactElement {
  const classes = useStyles()
  const viewEntity = useViewEntity()

  const columns: BasicColumn<T>[] = fields.map((field) => {
    const render = meta.fields[field]?.render
    return {
      field: field,
      hidden: false,
      render: render ? (row) => render(row[field]) : undefined,
    }
  })

  const rows: ReadonlyArray<T> = entities || []

  const typeOfMissingParent = isEntityType(parent)

  return (
    <div className={classes.entityView}>
      <Card>
        <CardContent>
          <Grid container direction={"column"}>
            <Grid item>
              <BasicTable
                rows={rows}
                columns={columns}
                maxTableContainerHeight={"50vh"}
                onRowClick={(row) => viewEntity(row)}
                entityMeta={meta}
              />
            </Grid>
            <Grid item>
              {typeOfMissingParent && (
                <Typography style={{ textAlign: "center" }}>
                  It looks like this ${EntityWords[typeOfMissingParent]} does not exist.
                </Typography>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </div>
  )
}

type MapToEntity<T extends Entity<T>, D> = (data: D) => Entity<T> | MissingEntity
type MapToEntities<T extends Entity<T>, D> = (data: D) => ReadonlyArray<T> | undefined

export default function EntityView<T extends Entity<T>, Data, P extends Entity<P> = T>({
  useStream,
  getEntities,
  getParent,
  fields,
  meta,
}: {
  useStream: () => KtgStream<Data>
  getParent?: MapToEntity<P, Data>
  getEntities: MapToEntities<T, Data>
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
}): ReactElement {
  const { data, loading } = useStream()

  const parent = data && getParent && getParent(data)
  const entities = data && getEntities(data)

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
          <EntityTable parent={parent || false} entities={entities} fields={fields} meta={meta} />
        </WhenReady>
      </Grid>
    </Grid>
  )
}
