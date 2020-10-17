import React, { ReactElement, useEffect, useState } from "react"
import { BasicColumn, BasicTable } from "../basic-table/basic-table"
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
  MissingEntity,
} from "../../entity/entity"
import WhenReady from "../when-ready"
import { KtgResult } from "../../lib/ktg/ktg"
import { toSentenceCase } from "../../lib/text/text"
import { KtLink } from "../kt-link"
import Wrap from "../wrap"
import { useRouter } from "next/router"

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
}))

export function EntityTable<T extends Entity<T>, P extends Entity<P> = T>({
  entities,
  fields,
  meta,
  parent,
  create,
  embed,
  untitled,
  onRowClick,
  isRowClickUnderway,
  onSelect,
  tableBodyClass,
  noLabels,
}: {
  entities?: ReadonlyArray<T>
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  parent: Entity<P> | MissingEntity<P> | false
  create: boolean
  embed: boolean
  untitled: boolean
  onRowClick?: (row: T) => void
  isRowClickUnderway?: boolean
  onSelect?: (selection: readonly T[]) => void
  tableBodyClass?: string
  noLabels?: boolean
}): ReactElement {
  const classes = useStyles()
  const viewEntity = useViewEntity()
  const router = useRouter()
  const [selection, setSelection] = useState<readonly T[] | undefined>([])
  useEffect(() => {
    if (selection === undefined) {
      return
    }
    if (onSelect === undefined) {
      return
    }
    onSelect(selection)
  }, [selection])
  const onRowClickImpl = (row: T) => {
    if (isRowClickUnderway) {
      return
    }
    if (!onRowClick) {
      viewEntity(row)
      return
    }
    onRowClick(row)
  }

  const columns: BasicColumn<T>[] = fields.map((field) => {
    const render = meta.fields[field]?.render
    return {
      field: field,
      hidden: false,
      render: render ? (row) => render(row[field]) : undefined,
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
      title = `Showing all ${meta.words.plural}.`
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
                    Create {toSentenceCase(meta.words.singular || meta.kind)}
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
              tableBodyClass={tableBodyClass}
              onRowClick={onRowClickImpl}
              entityMeta={meta}
              columnToSortBy={(meta.sort.length && meta.sort[0]) || undefined}
              sortDirection={(meta.sort.length && meta.fields[meta.sort[0]].order) || "asc"}
              columnSorters={columnSorters}
              disabled={isRowClickUnderway}
              headless={noLabels}
              selectionState={[selection, setSelection]}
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
type MapToEntities<T extends Entity<T>, D> = (data: D) => ReadonlyArray<T> | undefined

type EntityViewProps<T extends Entity<T>, Data, P extends Entity<P>> = {
  useStream: () => KtgResult<Data>
  getParent?: MapToEntity<P, Data>
  getEntities: MapToEntities<T, Data>
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  create?: boolean
  embed?: boolean
  untitled?: boolean
  onRowClick?: (row: T) => void
  isRowClickUnderway?: boolean
  onSelect?: (selection: readonly T[]) => void
  tableBodyClass?: string
  noLabels?: boolean
  className?: string
}

export default function EntityView<T extends Entity<T>, Data, P extends Entity<P> = T>({
  useStream,
  getEntities,
  getParent,
  fields,
  meta,
  create,
  embed,
  untitled,
  onRowClick,
  isRowClickUnderway,
  onSelect,
  tableBodyClass,
  noLabels,
  className,
}: EntityViewProps<T, Data, P>): ReactElement {
  const { data, loading } = useStream()

  const parent = data && getParent && getParent(data)
  const entities = data && getEntities(data)

  return (
    <WhenReady loading={loading} className={className}>
      <EntityTable
        create={create === true}
        parent={parent || false}
        entities={entities}
        fields={fields}
        meta={meta}
        embed={embed === true}
        untitled={untitled === undefined ? !!embed : untitled}
        onRowClick={onRowClick}
        isRowClickUnderway={isRowClickUnderway}
        onSelect={onSelect}
        tableBodyClass={tableBodyClass}
        noLabels={noLabels}
      />
    </WhenReady>
  )
}
