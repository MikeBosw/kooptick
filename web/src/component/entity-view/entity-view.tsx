import React, { ReactElement } from "react"
import { BasicColumn, BasicTable } from "../basic-table/basic-table"
import { Button, Card, CardContent, Grid, Typography } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import { getCreateRoute, useViewEntity } from "../../lib/route/route"
import {
  Entity,
  EntityField,
  EntityMeta,
  EntityWords,
  isEntity,
  isMissing,
  MissingEntity,
} from "../../entity/entity"
import WhenReady from "../when-ready"
import { KtgStream } from "../../lib/ktg/ktg"
import { toSentenceCase } from "../../lib/text/text"
import { KtLink } from "../kt-link"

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
  create,
}: {
  entities?: ReadonlyArray<T>
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  parent: Entity<P> | MissingEntity<P> | false
  create?: boolean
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

  const typeOfMissingParent = (parent && isMissing(parent)?.kind) || undefined
  let title: string
  if (entities && entities.length) {
    if (parent) {
      title = `${toSentenceCase(meta.words.plural)} for this ${parent.meta?.words.singular}`
    } else {
      title = `Showing all ${meta.words.plural}.`
    }
  } else {
    title = `You have no ${meta.words.plural} yet.`
  }
  const subtitle = (parent && isEntity(parent)?.name) || undefined
  return (
    <div className={classes.entityView}>
      <Card>
        <CardContent>
          <Grid container direction={"column"}>
            {create && !!entities?.length && (
              <Grid item>
                <Button>Create {toSentenceCase(meta.words.singular || meta.kind)}</Button>
              </Grid>
            )}
            <Grid item>
              <BasicTable
                title={title}
                subtitle={subtitle}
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
            {create && !entities?.length && (
              <Grid item>
                Would you like to <KtLink href={getCreateRoute(meta)}>create</KtLink> one?
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>
    </div>
  )
}

type MapToEntity<T extends Entity<T>, D> = (data: D) => Entity<T> | MissingEntity<T>
type MapToEntities<T extends Entity<T>, D> = (data: D) => ReadonlyArray<T> | undefined

export default function EntityView<T extends Entity<T>, Data, P extends Entity<P> = T>({
  useStream,
  getEntities,
  getParent,
  fields,
  meta,
  create,
}: {
  useStream: () => KtgStream<Data>
  getParent?: MapToEntity<P, Data>
  getEntities: MapToEntities<T, Data>
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  create?: boolean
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
          <EntityTable
            create={create}
            parent={parent || false}
            entities={entities}
            fields={fields}
            meta={meta}
          />
        </WhenReady>
      </Grid>
    </Grid>
  )
}
