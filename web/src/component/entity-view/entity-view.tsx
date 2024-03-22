import React, { CSSProperties, ReactElement, ReactNode, useEffect, useState } from "react"
import { BasicColumn, BasicTable, BasicTableProps } from "../basic-table/basic-table"
import { Card, CardContent, Collapse, Grid, Theme, Typography } from "@mui/material"
import makeStyles from "@mui/styles/makeStyles"
import { getCreateRoute, Routes, useViewEntity } from "../../lib/route/route"
import {
  asEntity,
  asMissing,
  comparators,
  Entity,
  EntityComparators,
  EntityField,
  EntityMeta,
  MapToEntities,
  MissingEntity,
} from "../../entity/entity"
import { KtgResult } from "../../lib/ktg/ktg"
import { joinTheTruthy, toSentenceCase } from "../../lib/text/text"
import { useRouter } from "next/router"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import ContainedTextButton from "../contained-text-button"
import { useIsWide } from "../../lib/screen"
import { useDefaultInvoiceCurrency } from "../../lib/data/i18n-ops"

const useStyles = makeStyles((theme: Theme) => ({
  entityViewMedium: {},
  entityViewFullSize: {
    width: "80vw",
  },
  entityView: {
    height: "100%",
    textAlign: "left",
  },
  entityViewEmbedded: {
    textAlign: "left",
  },
  createEntityContainer: {
    marginLeft: theme.spacing(2),
  },
  shortTableBody: {
    height: "50vh",
  },
}))

const EmptyShell: React.FunctionComponent = ({ children }) => <span>{children}</span>
const CardShell: React.FunctionComponent = ({ children }) => (
  <Card>
    <CardContent>{children}</CardContent>
  </Card>
)

export function EntityTable<T extends Entity<T>, P extends Entity<P> = T, C = T>({
  entities,
  fields,
  meta,
  parent,
  create,
  groupActions,
  allowEmptyTable,
  embed,
  untitled,
  onRowClick,
  isRowClickUnderway,
  selectionState: selectionState,
  selectionActions,
  noLabels,
  className,
  title: titleGiven,
  tableProps: tablePropsProp,
  style,
}: EntityTableProps<T, P, C>): ReactElement {
  const classes = useStyles()
  const wide = useIsWide()
  const viewEntity = useViewEntity("on-click")
  const router = useRouter()
  const { data: currency } = useDefaultInvoiceCurrency()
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
  const tableProps = {
    ...tablePropsProp,
    tableBodyClass: tablePropsProp?.tableBodyClass || (create ? classes.shortTableBody : undefined),
  }

  const columns: BasicColumn<T, C>[] = fields.map((field) => {
    const render = meta.fields[field]?.render
    const renderHeader = meta.fields[field]?.header
    return {
      field: field,
      hidden: false,
      label: (renderHeader && renderHeader().value) || undefined,
      align: (renderHeader && renderHeader().display.align) || undefined,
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
    if (titleGiven) {
      title = titleGiven
    } else if (metaOfPresentParent) {
      title = `${toSentenceCase(meta.words.plural)} for this ${metaOfPresentParent.words.singular}`
    } else {
      title = `${toSentenceCase(meta.words.plural)}`
    }
  } else {
    title = `You have no ${meta.words.plural} yet.`
  }
  const subtitle = (parent && asEntity(parent)?.name) || undefined
  const showGroupActions = !!(create || groupActions) && (!!entities?.length || allowEmptyTable)
  const tableContainerClass = embed ? classes.entityViewEmbedded : classes.entityView
  const tableContainerSizeClass =
    !embed && (wide ? classes.entityViewFullSize : classes.entityViewMedium)
  const Shell = embed ? EmptyShell : CardShell
  return (
    <div
      className={joinTheTruthy([tableContainerClass, tableContainerSizeClass, className])}
      style={style}
    >
      <Shell>
        <Gv>
          {showGroupActions && (
            <Gh right>
              {groupActions}
              {create && (
                <ContainedTextButton
                  onClick={() => Routes.go(router, getCreateRoute(meta), "on-click")}
                  color={"secondary"}
                >
                  New
                </ContainedTextButton>
              )}
            </Gh>
          )}
          <Grid item>
            {currency && (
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
                selectionActions={selectionActions}
                selectableRows={!!selectionState}
                keepExpandedIfEmpty={allowEmptyTable}
                currency={currency}
                {...tableProps}
              />
            )}
          </Grid>
          <Grid item>
            {typeOfMissingParent && (
              <Typography style={{ textAlign: "center" }}>
                It looks like this ${meta.words.singular} does not exist.
              </Typography>
            )}
          </Grid>
        </Gv>
      </Shell>
    </div>
  )
}

type MapToEntity<T extends Entity<T>, D> = (data: D) => Entity<T> | MissingEntity<T>

type EntityCommonProps<T extends Entity<T>, P extends Entity<P> = T, C = T> = {
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  embed?: boolean
  create?: boolean
  groupActions?: ReactNode
  allowEmptyTable?: boolean
  isRowClickUnderway?: boolean
  selectionState?: [ReadonlyArray<T>, (selection: ReadonlyArray<T>) => void]
  selectionActions?: readonly React.ReactElement[]
  noLabels?: boolean
  tableProps?: BasicTableProps<T, C>
  untitled?: boolean
  onRowClick?: (row: T) => void
  className?: string
  title?: string
  style?: CSSProperties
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
  getParent?: MapToEntity<P, Data>
  className?: string
  key?: unknown
  animatedIfLoading?: boolean
}

export default function EntityView<T extends Entity<T>, Data, P extends Entity<P> = T, C = T>({
  useStream,
  getEntities,
  getParent,
  fields,
  meta,
  create,
  allowEmptyTable,
  groupActions,
  embed,
  untitled,
  onRowClick,
  isRowClickUnderway,
  selectionState,
  selectionActions,
  noLabels,
  tableProps,
  className,
  title,
  style,
  animatedIfLoading,
}: EntityViewProps<T, Data, P, C>): ReactElement {
  const { data, loading } = useStream()
  const { data: currency, loading: loadingCurrency } = useDefaultInvoiceCurrency()
  // animatedIfLoading doesn't help at all when the rows are hard to render and there are many
  const [hide, setHide] = useState(loading && !!animatedIfLoading)
  useEffect(() => {
    if (loading || loadingCurrency) {
      return
    }
    const timeout = setTimeout(() => setHide(false), 2000)
    return () => clearTimeout(timeout)
  }, [loading, loadingCurrency])

  if (!data || !currency || loading) {
    return <span />
  }
  const parent = data && getParent && getParent(data)
  const entities = data && getEntities(data)?.map((e) => ({ ...e, meta }))

  return (
    <Collapse in={!hide} mountOnEnter={false} unmountOnExit={false}>
      <div>
        <EntityTable
          className={className}
          create={create === true}
          parent={parent || false}
          entities={entities}
          fields={fields}
          meta={meta}
          allowEmptyTable={allowEmptyTable}
          groupActions={groupActions}
          embed={embed === true}
          untitled={untitled === undefined ? !!embed : untitled}
          onRowClick={onRowClick}
          isRowClickUnderway={isRowClickUnderway}
          selectionState={selectionState}
          selectionActions={selectionActions}
          noLabels={noLabels}
          tableProps={tableProps}
          title={title}
          style={style}
        />
      </div>
    </Collapse>
  )
}
