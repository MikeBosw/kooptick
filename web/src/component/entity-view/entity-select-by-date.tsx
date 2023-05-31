import React, { ReactElement, useEffect, useState } from "react"
import { Moment, unix } from "moment"
import { Typography } from "@mui/material"
import { makeStyles } from "@mui/styles"
import { Entity, EntityField, EntityMeta } from "../../entity/entity"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { DateRangePicker } from "react-dates"
import EntityView from "./entity-view"
import ContainedTextButton from "../contained-text-button"
import { Theme } from "@mui/material/styles"
import { DEFAULT_TIME_ZONE, normalizeToYearMonthDate } from "../../lib/time/time"
import { useKooptianTimeZone } from "../../lib/data/kooptian-ops"

const useStyles = makeStyles((theme: Theme) => ({
  zero: {
    width: 0,
    height: 0,
    display: "none",
  },
  allowOverflow: {
    overflow: "visible",
  },
  invisible: {
    visibility: "hidden",
  },
  translucent: {
    opacity: 0.25,
  },
  selectEntitiesTable: {
    height: "30vh",
    minWidth: theme.spacing(63),
  },
  nothingLeftToAdd: {
    color: theme.palette.text.secondary,
  },
}))

const EntitySelectByDate = <
  T extends Entity<T> & { range: { startTs: number; endTs: number } }
>(props: {
  meta: EntityMeta<T>
  filterOn: "range" | "start" | "end"
  fields: readonly EntityField<T>[]
  entities: readonly T[]
  onSave: (selection: readonly T[]) => void
  isSaving: boolean
  obscured: boolean
  verb?: string
  onCancel?: () => void
  initStartDate?: Moment | null
  initEndDate?: Moment | null
}): ReactElement => {
  const {
    fields,
    isSaving,
    meta,
    onSave,
    entities,
    verb,
    onCancel,
    obscured,
    filterOn,
    initEndDate,
    initStartDate,
  } = props
  const classes = useStyles()
  const { data: timeZoneMaybe } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const timeZone = timeZoneMaybe || DEFAULT_TIME_ZONE
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const [selection, setSelection] = useState<readonly T[]>([])
  const [minStartDate, setStartDate] = useState<Moment | null>(initStartDate || null)
  const [maxEndDate, setEndDate] = useState<Moment | null>(initEndDate || null)
  const [frozenVerb, setFrozenVerb] = useState<{ oldVerb: string | undefined } | undefined>()
  useEffect(() => {
    if (obscured) {
      const t = setTimeout(() => {
        setStartDate(initStartDate || null)
        setEndDate(initEndDate || null)
        setSelection([])
        setFrozenVerb(undefined)
      }, 500)
      return () => clearTimeout(t)
    }
  }, [obscured])

  const openingMonth =
    minStartDate ||
    entities
      .map((b) => b.range.startTs)
      .sortStable((a, b) => b - a)
      .map((t) => unix(t / 1000))
      .map((m) => m.set({ date: 1 }))
      .first()

  const initialVisibleMonth = openingMonth && (() => openingMonth)

  const minDate = entities
    .map((b) => b.range.startTs)
    .sortStable((a, b) => a - b)
    .map((t) => unix(t / 1000).subtract(15, "days"))
    .first()
  const maxDate = entities
    .map((b) => b.range.endTs)
    .sortStable((a, b) => b - a)
    .map((t) => unix(t / 1000).add(130, "days"))
    .first()
  const isOutsideRange = (d: Moment) => {
    return (minDate && d.isBefore(minDate)) || (maxDate && d.isAfter(maxDate)) || false
  }
  const isWithinFilter = (b: T) => {
    const startDateToCheck = filterOn === "end" ? b.range.endTs : b.range.startTs
    const endDateToCheck = filterOn === "start" ? b.range.startTs : b.range.endTs
    const isOutsideStartDate =
      minStartDate && startDateToCheck <= minStartDate.clone().subtract(20, "hours").unix() * 1000
    const isOutsideEndDate =
      maxEndDate && endDateToCheck >= maxEndDate.clone().add(20, "hours").unix() * 1000
    return !isOutsideStartDate && !isOutsideEndDate
  }
  return (
    <Gv>
      <Gh>
        <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
          Which {meta.words.plural} would you like to{" "}
          {(frozenVerb ? frozenVerb.oldVerb : verb) || "include"}?
        </Typography>
      </Gh>
      <Gh spread>
        <Gh>
          <Typography>Filter by</Typography>
          <DateRangePicker
            disabled={isSaving}
            initialVisibleMonth={initialVisibleMonth}
            startDate={minStartDate}
            endDate={maxEndDate}
            // start date and end date "ids" are actually labels that help with accessibility
            startDateId="start_date_of_bookings_to_include"
            endDateId="end_date_of_bookings_to_include"
            onDatesChange={({ startDate, endDate }) => {
              if (
                (startDate && isOutsideRange(startDate)) ||
                (endDate && isOutsideRange(endDate))
              ) {
                return
              }
              setStartDate(normalizeToYearMonthDate(startDate, timeZone, "start"))
              setEndDate(normalizeToYearMonthDate(endDate, timeZone, "end"))
            }}
            focusedInput={focusedInput}
            onFocusChange={(focusedInput) => {
              if (!focusedInput) {
                if (selection.filter((b) => !isWithinFilter(b))) {
                  setSelection(selection.filter((b) => isWithinFilter(b)))
                }
              }
              setFocusedInput(focusedInput)
            }}
            numberOfMonths={1}
            isOutsideRange={isOutsideRange}
            small
          />
        </Gh>
        <Gh>
          <ContainedTextButton
            onClick={() => {
              setFrozenVerb({ oldVerb: verb })
              onSave(selection)
            }}
            color={"secondary"}
            disabled={selection.length === 0 || isSaving}
          >
            {(frozenVerb ? frozenVerb.oldVerb : verb) || "Save"}
          </ContainedTextButton>
          {onCancel && (
            <ContainedTextButton
              onClick={() => {
                setSelection([])
                setStartDate(null)
                setEndDate(null)
                onCancel()
              }}
              color={"primary"}
            >
              Cancel
            </ContainedTextButton>
          )}
        </Gh>
      </Gh>
      {entities.filter(isWithinFilter).length === 0 && (
        <Gv>
          <div />
          <div />
          <Gh>
            <Typography className={classes.nothingLeftToAdd}>
              No further {meta.words.plural} to {verb || "include"} in the selected date range.
            </Typography>
          </Gh>
        </Gv>
      )}
      <EntityView<T, readonly T[]>
        useStream={() => ({ data: entities, loading: false })}
        getEntities={() => entities.filter(isWithinFilter)}
        fields={fields}
        meta={meta}
        embed
        className={focusedInput ? "translucent" : undefined}
        selectionState={[selection, setSelection]}
        onRowClick={() => undefined}
        tableProps={{
          tableBodyClass: classes.selectEntitiesTable,
          lockSort: true,
          disabled: !!focusedInput,
        }}
      />
    </Gv>
  )
}

export default EntitySelectByDate
