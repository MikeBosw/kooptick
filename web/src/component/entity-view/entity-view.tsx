import React, { ReactElement } from "react"
import { KooptianData, useClientStream } from "../../lib/data/data-ops"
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
} from "../../entity/entity-type"
import WhenReady from "../when-ready"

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
  fields: ReadonlyArray<FieldSpec<T>>
  meta: EntityMeta<T>
  parent: Entity<P> | MissingEntity | false
}): ReactElement {
  const classes = useStyles()
  const viewEntity = useViewEntity()

  const columns: BasicColumn<T>[] = fields.map(({ field, render }) => {
    return {
      field: field,
      hidden: false,
      render: render ? (row) => render(row[field], row) : undefined,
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

type FieldTransform = <T extends Entity<T>, K extends keyof T>(
  value: T[K],
  entity?: T
) => ReactElement

type FieldSpec<T extends Entity<T>> = {
  readonly field: EntityField<T>
  readonly render?: FieldTransform
}

type MapToEntity<T extends Entity<T>> = (data: KooptianData) => Entity<T> | MissingEntity
type MapToEntities<T extends Entity<T>> = (data: KooptianData) => ReadonlyArray<T> | undefined

export default function EntityView<T extends Entity<T>, P extends Entity<P> = T>({
  getEntities,
  getParent,
  fields,
  meta,
}: {
  getParent?: MapToEntity<P>
  getEntities: MapToEntities<T>
  fields: ReadonlyArray<FieldSpec<T>>
  meta: EntityMeta<T>
}): ReactElement {
  const { data, loading } = useClientStream()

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
