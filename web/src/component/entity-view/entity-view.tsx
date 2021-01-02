import React, { ReactElement } from "react"
import { BasicColumn, BasicTable, BasicTableProps } from "../basic-table/basic-table"
import { Button, Card, CardContent, Grid, Theme, Typography } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import { getCreateRoute, useViewEntity } from "../../lib/route/route"
import {
  asEntity,
  asMissing,
  comparators,
  Entity,
  EntityComparators,
  EntityField,
  EntityMeta,
  EntityWords,
  MapToEntities,
  MissingEntity,
} from "../../entity/entity"
import { KtgResult } from "../../lib/ktg/ktg"
import { toSentenceCase } from "../../lib/text/text"
import { KtLink } from "../kt-link"
import Wrap from "../wrap"
import { useRouter } from "next/router"
import { useLoadingEffect } from "../../lib/loading/loading-context"

const useStyles = makeStyles((theme: Theme) => ({
  entityView: {
    width: "80vw",
    height: "100%",
    textAlign: "left",
  },
  entityViewEmbedded: {
    textAlign: "left",
  },
  createEntityContainer: {
    marginLeft: theme.spacing() * 2,
  },
  shortTableBody: {
    height: "50vh",
  },
}))

export function EntityTable<T extends Entity<T>, P extends Entity<P> = T, C = T>({
  entities,
  fields,
  meta,
  parent,
  create,
  embed,
  untitled,
  onRowClick,
  isRowClickUnderway,
  selectionState,
  noLabels,
  tableProps: tablePropsProp,
}: EntityTableProps<T, P, C>): ReactElement {
  const classes = useStyles()
  const viewEntity = useViewEntity()
  const router = useRouter()
  const onRowClickImpl = (row: T) => {
    if (isRowClickUnderway) {
      return
    }
    if (!onRowClick) {
      if (!selectionState) {
        viewEntity(row)
      }
      return
    }
    onRowClick(row)
  }
  const tableProps = {
    ...tablePropsProp,
    tableBodyClass: tablePropsProp?.tableBodyClass || (create ? classes.shortTableBody : undefined),
  }

  const columns: BasicColumn<T, C>[] = fields.map((field) => {
    const render = meta.fields[field]?.render
    return {
      field: field,
      hidden: false,
      label: (meta.fields[field]?.header || (() => undefined))(),
      render: render
        ? (row, rowState) => {
          return render(row[field], row, rowState || row)
        }
        : undefined,
      kind: meta.fields[field]?.contentType || "text",
    }
  })

  const rows: ReadonlyArray<T> = entities || []
  const columnSorters: EntityComparators<T> = comparators(meta)

  const typeOfMissingParent = (parent && asMissing(parent)?.kind) || undefined
  const metaOfPresentParent = (parent && asEntity(parent)?.meta) || undefined
  let title: string
  if (entities && entities.length) {
    if (metaOfPresentParent) {
      title = `${toSentenceCase(meta.words.plural)} for this ${metaOfPresentParent.words.singular}`
    } else {
      title = `${toSentenceCase(meta.words.plural)}`
    }
  } else {
    title = `You have no ${meta.words.plural} yet.`
  }
  const subtitle = (parent && asEntity(parent)?.name) || undefined
  return (
    <div className={embed ? classes.entityViewEmbedded : classes.entityView}>
      <Wrap
        when={!embed}
        wrapper={({ children }) => (
          <Card>
            <CardContent>{children}</CardContent>
          </Card>
        )}
      >
        <Grid container direction={"column"}>
          {create && !!entities?.length && (
            <Grid item>
              <Grid container direction={"column"} alignItems={"center"} alignContent={"center"}>
                <Grid item>
                  <Button
                    onClick={() => router.push(getCreateRoute(meta)).then()}
                    color={"primary"}
                    variant={"contained"}
                  >
                    Create {toSentenceCase(meta.words.singular)}
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          )}
          <Grid item>
            <BasicTable
              title={untitled ? undefined : title}
              subtitle={untitled ? undefined : subtitle}
              rows={rows}
              columns={columns}
              onRowClick={onRowClickImpl}
              entityMeta={meta}
              columnToSortBy={(meta.sort.length && meta.sort[0]) || undefined}
              sortDirection={(meta.sort.length && meta.fields[meta.sort[0]].order) || "asc"}
              columnSorters={columnSorters}
              disabled={isRowClickUnderway}
              noHeader={noLabels}
              selectionState={selectionState}
              selectableRows={!!selectionState}
              {...tableProps}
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
              <span className={classes.createEntityContainer}>
                Would you like to <KtLink href={getCreateRoute(meta)}>create</KtLink> one?
              </span>
            </Grid>
          )}
        </Grid>
      </Wrap>
    </div>
  )
}

type MapToEntity<T extends Entity<T>, D> = (data: D) => Entity<T> | MissingEntity<T>

type EntityCommonProps<T extends Entity<T>, P extends Entity<P> = T, C = T> = {
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  embed?: boolean
  create?: boolean
  isRowClickUnderway?: boolean
  selectionState?: [ReadonlyArray<T>, (selection: ReadonlyArray<T>) => void]
  noLabels?: boolean
  tableProps?: BasicTableProps<T, C>
  untitled?: boolean
  onRowClick?: (row: T) => void
}

type EntityTableProps<T extends Entity<T>, P extends Entity<P> = T, C = T> = EntityCommonProps<
  T,
  P,
  C
> & {
  entities?: ReadonlyArray<T>
  parent: Entity<P> | MissingEntity<P> | false
}

type EntityViewProps<T extends Entity<T>, Data, P extends Entity<P>, C = T> = EntityCommonProps<
  T,
  P,
  C
> & {
  useStream: () => KtgResult<Data>
  getEntities: MapToEntities<T, Data>
  filter?: (entity: T) => boolean
  getParent?: MapToEntity<P, Data>
  className?: string
  key?: unknown
}

export default function EntityView<T extends Entity<T>, Data, P extends Entity<P> = T, C = T>({
  useStream,
  getEntities,
  getParent,
  filter,
  fields,
  meta,
  create,
  embed,
  untitled,
  onRowClick,
  isRowClickUnderway,
  selectionState,
  noLabels,
  tableProps,
  className,
  key,
}: EntityViewProps<T, Data, P, C>): ReactElement {
  const { data, loading } = useStream()
  useLoadingEffect(`entity-view-${meta.kind}-${key}`, loading, [loading])

  const parent = data && getParent && getParent(data)
  const entities = data && getEntities(data)?.map((e) => ({ ...e, meta }))
  const filtered = filter ? entities?.filter(filter) : entities

  return (
    <span className={className}>
      <EntityTable
        create={create === true}
        parent={parent || false}
        entities={filtered}
        fields={fields}
        meta={meta}
        embed={embed === true}
        untitled={untitled === undefined ? !!embed : untitled}
        onRowClick={onRowClick}
        isRowClickUnderway={isRowClickUnderway}
        selectionState={selectionState}
        noLabels={noLabels}
        tableProps={tableProps}
      />
    </span>
  )
}
