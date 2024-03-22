import React, { ReactElement, ReactNode, useEffect, useRef, useState } from "react"
import clsx from "clsx"
import { lighten, Theme } from "@mui/material/styles"
import createStyles from "@mui/styles/createStyles"
import makeStyles from "@mui/styles/makeStyles"
import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TablePagination from "@mui/material/TablePagination"
import TableRow from "@mui/material/TableRow"
import TableSortLabel from "@mui/material/TableSortLabel"
import Toolbar from "@mui/material/Toolbar"
import Typography from "@mui/material/Typography"
import Checkbox from "@mui/material/Checkbox"
import IconButton from "@mui/material/IconButton"
import Tooltip from "@mui/material/Tooltip"
import DeleteIcon from "@mui/icons-material/Delete"
import FilterListIcon from "@mui/icons-material/FilterList"
import { centsToMoneyString } from "../../lib/money/money"
import { useIsCramped } from "../../lib/screen"
import { Card, Grid } from "@mui/material"
import { be } from "../../lib/nulls"
import { Entity, EntityComparators, EntityField, EntityMeta, FieldMeta } from "../../entity/entity"
import Arrays from "../../lib/arrays"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { EditOutlined, RemoveCircleOutlined } from "@mui/icons-material"
import ContainedIconButton from "../contained-icon-button"
import { joinTheTruthy } from "../../lib/text/text"
import { Currency } from "../../lib/money/currency"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    root: {
      width: "100%",
      height: "100%",
    },
    paper: {
      width: "100%",
      marginBottom: theme.spacing(2),
    },
    table: {},
    visuallyHidden: {
      border: 0,
      clip: "rect(0 0 0 0)",
      height: 1,
      margin: -1,
      overflow: "hidden",
      padding: 0,
      position: "absolute",
      top: 20,
      width: 1,
    },
    cellForSmallScreen: {
      fontSize: theme.typography.caption.fontSize,
      padding: "6px 10px 6px 10px",
    },
    cell: {},
    tableContainer: {
      maxHeight: "100%",
    },
    disabled: {},
    clickableRow: {
      cursor: "pointer",
    },
    tableScrollableCard: {
      height: "55vh",
    },
    tableScrollableCardEmpty: {
      height: "0vh",
    },
    subtitle: {
      color: theme.palette.grey["50"],
    },
    fullHeight: {
      height: "100%",
    },
    darkGray: {
      color: theme.palette.grey["A700"],
    },
  })
)

function TableSummary<T extends Entity<T>>(): ReactElement {
  return (
    <Grid
      direction={"column"}
      container
      justifyContent={"center"}
      alignItems={"center"}
      alignContent={"center"}
      spacing={2}
    >
      <Grid item>
        <span />
      </Grid>
    </Grid>
  )
}

const defaultRowsPerPage = 100

function descendingComparator<T extends Entity<T>>(
  a: T,
  b: T,
  orderBy: keyof T,
  columnSorters?: EntityComparators<T>
) {
  const sorter = columnSorters && columnSorters[orderBy]
  if (sorter) {
    return -1 * sorter(a[orderBy], b[orderBy])
  }
  if (typeof a[orderBy] === "string" && typeof b[orderBy] === "string") {
    return `${b[orderBy]}`.localeCompare(`${a[orderBy]}`, undefined, { numeric: true })
  }
  if (b[orderBy] < a[orderBy]) {
    return -1
  }
  if (b[orderBy] > a[orderBy]) {
    return 1
  }
  if (b[orderBy] === a[orderBy]) {
    return 0
  }
  return `${b[orderBy]}`.localeCompare(`${a[orderBy]}`, undefined, { numeric: true })
}

type Ordering = "asc" | "desc"

function getComparator<T extends Entity<T>>(
  order: Ordering,
  orderBy: keyof T,
  columnSorters?: EntityComparators<T>
): (a: T, b: T) => number {
  return order === "desc"
    ? (a, b) => descendingComparator(a, b, orderBy, columnSorters)
    : (a, b) => -descendingComparator(a, b, orderBy, columnSorters)
}

export interface BasicColumn<RowData extends Entity<RowData>, C = RowData> {
  key?: string
  field?: EntityField<RowData>
  disablePadding?: boolean
  label?: ReactNode
  kind?: FieldMeta<never, never>["contentType"] | "action"
  render?: (row: RowData, rowState?: C) => JSX.Element | string
  disableSorting?: boolean
  hidden?: boolean
  align?: "left" | "right"
}

function getColumnAlignment<T extends Entity<T>, C>(column: BasicColumn<T, C>): "right" | "left" {
  if (column.align) {
    return column.align
  }
  return column.kind === "numeric" || column.kind === "cents" || column.kind === "action"
    ? "right"
    : "left"
}

interface EnhancedTableProps<RowData extends Entity<RowData>, C = RowData> {
  classes: ReturnType<typeof useStyles>
  numSelected: number
  onRequestSort: (event: React.MouseEvent<unknown>, property: keyof RowData) => void
  onSelectAllClick: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void
  order: Ordering
  orderBy: string
  orderLocked?: boolean
  rowCount: number
  headCells: readonly BasicColumn<RowData, C>[]
  selectableRows?: boolean
  entityMeta: EntityMeta<RowData>
}

function EnhancedTableHead<RowData extends Entity<RowData>, C = RowData>(
  props: EnhancedTableProps<RowData, C>
) {
  const {
    classes,
    onSelectAllClick,
    order,
    orderBy,
    orderLocked,
    numSelected,
    rowCount,
    onRequestSort,
    headCells,
    selectableRows,
    entityMeta,
  } = props
  const createSortHandler = (property: keyof RowData) => (event: React.MouseEvent<unknown>) => {
    onRequestSort(event, property)
  }

  if (numSelected > rowCount) {
    console.error("more rows selected than exist:", { numSelected, rowCount })
  }

  return (
    <TableHead>
      <TableRow>
        {selectableRows && (
          <TableCell padding="checkbox">
            <Checkbox
              indeterminate={numSelected > 0 && numSelected < rowCount}
              checked={rowCount > 0 && numSelected === rowCount}
              onChange={onSelectAllClick}
              inputProps={{ "aria-label": "select all desserts" }}
            />
          </TableCell>
        )}
        {headCells
          .filter((headCell) => !headCell.hidden)
          // the column widths wiggle about when there's an empty data set, so show just the first
          .filter((headCell, i) => rowCount > 0 || i === 0)
          .map((headCell) => (
            <TableCell
              key={`${headCell.key || headCell.field}`}
              align={getColumnAlignment(headCell)}
              padding={headCell.disablePadding ? "none" : "normal"}
              sortDirection={orderBy === headCell.field ? order : false}
            >
              {headCell.disableSorting || !headCell.field ? (
                headCell.label || (headCell.field && entityMeta.fields[headCell.field]?.name)
              ) : (
                <TableSortLabel
                  active={!orderLocked && orderBy === headCell.field}
                  direction={orderBy === headCell.field ? order : "asc"}
                  onClick={createSortHandler(headCell.field)}
                  disabled={orderLocked}
                >
                  {headCell.label || (headCell.field && entityMeta.fields[headCell.field]?.name)}
                  {orderBy === headCell.field ? (
                    <span className={classes.visuallyHidden}>
                      {order === "desc" ? "sorted descending" : "sorted ascending"}
                    </span>
                  ) : null}
                </TableSortLabel>
              )}
            </TableCell>
          ))}
      </TableRow>
    </TableHead>
  )
}

const useToolbarStyles = makeStyles((theme: Theme) =>
  createStyles({
    root: {
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(1),
    },
    highlight:
      theme.palette.mode === "light"
        ? {
          color: theme.palette.primary.main,
          backgroundColor: lighten(theme.palette.primary.light, 0.85),
        }
        : {
          color: theme.palette.text.primary,
          backgroundColor: theme.palette.secondary.dark,
        },
    title: {},
    subtitle: {
      flex: "1 1 100%",
      color: theme.palette.text.secondary,
    },
  })
)

interface EnhancedTableToolbarProps extends React.PropsWithChildren<unknown> {
  numSelected: number
  title: string
  subtitle?: string
  search?: boolean
  filterComponent?: React.FunctionComponent
  actions?: ReadonlyArray<ReactNode>
}

const EnhancedTableToolbar = (props: EnhancedTableToolbarProps) => {
  const classes = useToolbarStyles()
  const { numSelected, title, subtitle, filterComponent: FilterComponent, actions } = props

  if (!title) {
    return <span />
  }

  return (
    <Toolbar
      className={clsx(classes.root, {
        [classes.highlight]: numSelected > 0,
      })}
    >
      <Gv>
        {!!subtitle && (
          <Typography className={classes.subtitle} variant="body1" id="tableSubtitle">
            {subtitle}
          </Typography>
        )}
        <Gh spread>
          <Typography className={classes.title} variant="h6" id="tableTitle">
            {title}
          </Typography>
          {FilterComponent ? <FilterComponent /> : <span />}
        </Gh>
      </Gv>
      {numSelected > 0 ? (
        actions ? (
          actions.map((action, index) => (
            <span style={{ paddingLeft: "0.75em" }} key={index}>
              {action}
            </span>
          ))
        ) : (
          <Tooltip title="Delete">
            <IconButton aria-label="delete" size="large">
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        )
      ) : (
        <span style={{ paddingLeft: "0.75em" }}>
          <ContainedIconButton wee aria-label="filter list" style={{ visibility: "hidden" }}>
            <FilterListIcon />
          </ContainedIconButton>
        </span>
      )}
    </Toolbar>
  )
}

export type BasicTableProps<T extends Entity<T>, RowState = T> = {
  dense?: boolean
  tableBodyClass?: string
  disabled?: boolean
  noHeader?: boolean
  title?: string
  lockSort?: boolean
  actionsDisabled?: boolean
  selectableRows?: boolean
  createRowState?: (r: T) => RowState
  onRowClick?: (row: T, index: number) => void
  onEditClick?: (row: T) => void
  onDeleteClick?: (row: T) => void
  actionsComponent?: React.FunctionComponent<{ entity: T; state?: RowState }>
  filter?: (entity: T) => boolean
  filterComponent?: React.FunctionComponent
  rowClass?: (row: T, index: number) => string | undefined
  cellClass?: (row: T, index: number, field: keyof T) => string | undefined
}

type BasicTableDefaultProps<T extends Entity<T>, C = T> = BasicTableProps<T, C> & {
  columns: BasicColumn<T, C>[]
  keepExpandedIfEmpty?: boolean
  subtitle?: string
  rows: ReadonlyArray<T>
  columnToSortBy?: keyof T
  sortDirection?: "asc" | "desc"
  columnSorters?: EntityComparators<T>
  selectionState?: [ReadonlyArray<T>, (selection: ReadonlyArray<T>) => void]
  selectionActions?: readonly React.ReactElement[]
  entityMeta: EntityMeta<T>
  currency: Currency
}

const ActionButtons: React.FunctionComponent<{
  row: unknown
  onEditClick?: (row: unknown) => void
  onDeleteClick?: (row: unknown) => void
  disabled: boolean
}> = ({ row, disabled, onEditClick, onDeleteClick }) => {
  if (!onEditClick && !onDeleteClick) {
    return <span />
  }
  return (
    <div style={onEditClick && onDeleteClick ? { minWidth: "80px" } : {}}>
      <Gh right>
        {onEditClick && (
          <IconButton
            title={"Edit"}
            size={"small"}
            color={"secondary"}
            disabled={disabled}
            onClick={(evt) => {
              evt.stopPropagation()
              onEditClick(row)
            }}
          >
            <EditOutlined />
          </IconButton>
        )}
        {onDeleteClick && (
          <IconButton
            title={"Remove"}
            size={"small"}
            color={"primary"}
            disabled={disabled}
            onClick={(evt) => {
              evt.stopPropagation()
              onDeleteClick(row)
            }}
          >
            <RemoveCircleOutlined />
          </IconButton>
        )}
      </Gh>
    </div>
  )
}

function BasicTableRow<RowData extends Entity<RowData>, C>({
  ariaChecked,
  className,
  cellClass,
  columns,
  createRowState,
  dense,
  disabled,
  labelId,
  meta,
  onRowClick,
  onSelectClick,
  predicate,
  row,
  selectableRows,
  currency,
}: {
  row: RowData
  className: string
  cellClass?: (row: RowData, index: number, field: EntityField<RowData>) => string | undefined
  disabled?: boolean
  onRowClick: (event: React.MouseEvent) => void
  onSelectClick: (event: React.MouseEvent) => void
  ariaChecked: boolean
  selectableRows?: boolean
  labelId: string
  columns: readonly BasicColumn<RowData, C>[]
  predicate: (column: BasicColumn<RowData, C>) => boolean
  dense?: boolean
  createRowState?: (r: RowData) => C
  meta: EntityMeta<RowData>
  currency: Currency
}) {
  const classes = useStyles()
  const state = createRowState && createRowState(row)

  const render = (column: BasicColumn<RowData, C>) => {
    if (column.render) {
      return column.render(row, state)
    }
    if (!column.field) {
      return ""
    }
    if (column.kind === "cents") {
      return `${centsToMoneyString(currency, Number(row[column.field] || 0))}`
    }
    if (column.kind === "timestamp") {
      return `${new Date(Number(row[column.field])).toLocaleDateString()}`
    }
    return row[column.field]
  }

  return (
    <TableRow
      className={className}
      hover={!disabled}
      onClick={onRowClick}
      role="checkbox"
      aria-checked={ariaChecked}
      tabIndex={-1}
      selected={ariaChecked}
    >
      {selectableRows && (
        <TableCell padding="checkbox">
          <Checkbox
            onClick={(evt) => {
              evt.stopPropagation()
              onSelectClick(evt)
            }}
            checked={ariaChecked}
            inputProps={{ "aria-labelledby": labelId }}
            disabled={disabled}
          />
        </TableCell>
      )}
      {columns.filter(predicate).map((column, index) => {
        const cellId = `${getKey(row, meta)}-${column.key || column.field}`
        const defaultCellClass = dense ? classes.cellForSmallScreen : classes.cell
        const customCellClass = cellClass && column.field && cellClass(row, index, column.field)
        const cellClasses = joinTheTruthy([defaultCellClass, customCellClass])
        const value = render(column)
        return index === 0 ? (
          <TableCell className={cellClasses} key={cellId} id={cellId} scope="row">
            {value}
          </TableCell>
        ) : (
          <TableCell
            className={cellClasses}
            key={cellId}
            id={cellId}
            align={getColumnAlignment(column)}
          >
            {value}
          </TableCell>
        )
      })}
    </TableRow>
  )
}

function getKey<T extends Entity<T>>(row: T, meta: EntityMeta<T>) {
  return (meta.getKey && meta.getKey(row)) || row.id
}

const BasicTableFiltered = <RowData extends Entity<RowData>, C = RowData>({
  dense: denseProp,
  columns: dataColumns,
  title,
  subtitle,
  rows,
  noHeader,
  lockSort,
  columnToSortBy,
  sortDirection,
  columnSorters,
  selectableRows,
  selectionState,
  selectionActions,
  createRowState,
  rowClass,
  cellClass,
  onRowClick,
  onEditClick,
  onDeleteClick,
  entityMeta: meta,
  tableBodyClass,
  disabled,
  actionsDisabled,
  actionsComponent: ActionsComponent,
  filterComponent,
  keepExpandedIfEmpty,
  currency,
}: BasicTableDefaultProps<RowData, C>): ReactElement => {
  if (selectableRows && (onEditClick || onDeleteClick)) {
    throw new Error("either rows are selectable, or an edit/delete action is available; not both")
  }
  const classes = useStyles()
  const dense = useIsCramped() || !!denseProp
  const [order, setOrder] = React.useState<Ordering>(sortDirection || "asc")
  const [orderBy, setOrderBy] = React.useState<keyof RowData | undefined>(columnToSortBy)
  const [selectedInternal, setSelectedInternal] = React.useState<ReadonlyArray<RowData>>([])
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(defaultRowsPerPage)
  const [selectedExternal, setSelectedExternal] = selectionState || [undefined, undefined]
  const [scrollBarState, setScrollBarState] = useState({ show: false, showed: false })
  const scrollableElement = useRef(null)
  useEffect(() => {
    if (!scrollBarState.show) {
      return
    }
    const target = scrollableElement.current as unknown as Element
    if (!target) {
      return
    }
    // wiggle the scrollable element so that OS X users can see the scroll bar
    if (target.scrollTo && target.scrollTop) {
      target.scrollTo(0, target.scrollTop + 1)
      target.scrollTo(0, target.scrollTop - 1)
    }
    setScrollBarState({ show: false, showed: true })
  }, [scrollBarState])

  const rowById = new Map<string | number, { row: RowData; index: number }>()
  rows.forEach((row, index) => rowById.set(getKey(row, meta), { row, index }))
  const selected = (selectionState && selectedExternal) || selectedInternal
  const setSelected = (selectionState && setSelectedExternal) || setSelectedInternal
  const columns: readonly BasicColumn<RowData, C>[] = [
    ...dataColumns,
    {
      key: "actions",
      kind: "action",
      disableSorting: true,
      render(row, state) {
        return ActionsComponent ? (
          <ActionsComponent key={row.id} entity={row} state={state} />
        ) : (
          <ActionButtons
            row={row}
            key={row.id}
            onEditClick={onEditClick as (row: unknown) => void}
            onDeleteClick={onDeleteClick as (row: unknown) => void}
            disabled={!!disabled || !!actionsDisabled}
          />
        )
      },
    },
  ]
  columns.forEach((column) => {
    if (!column.field && !column.key) {
      throw new Error("must specify either a key or field for column:" + column)
    }
    if (!column.field && !column.render) {
      throw new Error("must specify either a render function or a field for column:" + column)
    }
  })

  const showScrollBarOnce = () => {
    if (scrollBarState.showed) {
      return
    }
    setScrollBarState({ show: true, showed: false })
  }

  const handleRequestSort = (event: React.MouseEvent<unknown>, property: keyof RowData) => {
    const isAsc = orderBy === property && order === "asc"
    setOrder(isAsc ? "desc" : "asc")
    setOrderBy(property)
  }

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) {
      return
    }
    if (event.target.checked) {
      setSelected(rows)
      return
    }
    setSelected([])
  }

  const handleClick = (event: React.MouseEvent<unknown>, id: string, asSelection: boolean) => {
    if (disabled) {
      return
    }
    const { row, index } = be(rowById.get(id))
    if (onRowClick && !asSelection) {
      onRowClick(row, index)
    }
    if (!selectableRows) {
      return
    }
    const selectedIndex = selected.map((s) => getKey(s, meta)).indexOf(id)
    let newSelected: RowData[] = []
    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, row)
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1))
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1))
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      )
    }

    setSelected(newSelected)
  }

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const isSelected = (id: string) => {
    const row = rowById.get(id)?.row
    return !!row && selected.map((s) => getKey(s, meta)).indexOf(getKey(row, meta)) !== -1
  }

  const numEmptyRows =
    rowsPerPage >= rows.length
      ? 0
      : rowsPerPage - Math.min(rowsPerPage, rows.length - page * rowsPerPage)

  const bodyClass =
    tableBodyClass || (rows.length ? classes.tableScrollableCard : classes.tableScrollableCardEmpty)
  return (
    <div className={classes.root}>
      <EnhancedTableToolbar
        numSelected={selected.length}
        title={title || ""}
        subtitle={subtitle || ""}
        filterComponent={filterComponent}
        actions={selectionActions}
      />
      {(rows.length || keepExpandedIfEmpty || undefined) && (
        <Card variant={"outlined"} className={bodyClass} onMouseEnter={showScrollBarOnce}>
          <TableContainer
            className={
              disabled ? `${classes.tableContainer} ${classes.disabled}` : classes.tableContainer
            }
            ref={scrollableElement}
          >
            <Table
              className={classes.table}
              aria-labelledby="tableTitle"
              size={dense ? "small" : "medium"}
              aria-label="enhanced table"
              stickyHeader
            >
              {!noHeader && (
                <EnhancedTableHead
                  classes={classes}
                  numSelected={selected.length}
                  order={order}
                  orderBy={String(orderBy)}
                  orderLocked={disabled || lockSort}
                  onSelectAllClick={handleSelectAllClick}
                  onRequestSort={handleRequestSort}
                  rowCount={rows.length}
                  headCells={columns}
                  selectableRows={selectableRows}
                  entityMeta={meta}
                />
              )}
              <TableBody style={{ overflowY: "auto" }}>
                {(
                  (orderBy && rows.sortStable(getComparator(order, orderBy, columnSorters))) ||
                  rows
                )
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row, index) => {
                    const isItemSelected = isSelected(String(getKey(row, meta)))
                    const labelId = `enhanced-table-checkbox-${index}`
                    const rowClassCustom = (rowClass && rowClass(row, index)) || undefined
                    const rowClassCursor =
                      [onRowClick && !disabled && classes.clickableRow] || undefined
                    const rowClasses = [rowClassCustom, rowClassCursor].filter((r) => !!r).join(" ")
                    return (
                      <BasicTableRow<RowData, C>
                        key={getKey(row, meta)}
                        row={row}
                        cellClass={cellClass}
                        className={rowClasses}
                        disabled={disabled}
                        onRowClick={(event) => handleClick(event, getKey(row, meta), false)}
                        onSelectClick={(event) => handleClick(event, getKey(row, meta), true)}
                        ariaChecked={isItemSelected}
                        selectableRows={selectableRows}
                        labelId={labelId}
                        columns={columns}
                        predicate={(column) => !column.hidden}
                        dense={dense}
                        createRowState={createRowState}
                        meta={meta}
                        currency={currency}
                      />
                    )
                  })}
                {numEmptyRows > 0 && (
                  <TableRow style={{ height: (dense ? 33 : 53) * numEmptyRows }}>
                    <TableCell colSpan={6} />
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {rows.length === 0 && (
            <div style={{ height: "80%" }}>
              <Gv className={classes.fullHeight}>
                <Gh>
                  <Typography>No {meta.words.singular} to show.</Typography>
                </Gh>
              </Gv>
            </div>
          )}
        </Card>
      )}
      {rows.length > defaultRowsPerPage ? (
        <TablePagination
          component={"div"}
          rowsPerPageOptions={[defaultRowsPerPage, 250, 500]}
          count={rows.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      ) : (
        <TableSummary<RowData> />
      )}
    </div>
  )
}

export const BasicTable = <RowData extends Entity<RowData>, C = RowData>(
  props: BasicTableDefaultProps<RowData, C>
): ReactElement => {
  const { rows: rowsUnfiltered, filter, ...rest } = props
  const rows = filter ? rowsUnfiltered.filter(filter) : rowsUnfiltered
  return <BasicTableFiltered rows={rows} {...rest} />
}
