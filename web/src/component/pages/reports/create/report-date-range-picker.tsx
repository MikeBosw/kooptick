import React, { useCallback, useEffect, useState } from "react"
import { InvoiceBatch, useInvoiceBatches } from "../../../../lib/data/invoice-ops"
import { Moment } from "moment/moment"
import moment from "moment"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import {
  Collapse,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Theme,
  Typography,
} from "@mui/material"
import { DateRangePicker } from "react-dates"
import makeStyles from "@mui/styles/makeStyles"
import { useRouter } from "next/router"
import { hashFromDates } from "../../../../lib/route/dates-from-route"
import ContainedTextButton from "../../../contained-text-button"
import { useLoadingEffect, useLoadingOverlayEffect } from "../../../../lib/loading/loading-context"
import { useKooptianTimeZone } from "../../../../lib/data/kooptian-ops"
import { DEFAULT_TIME_ZONE, normalizeToYearMonthDate } from "../../../../lib/time/time"

const styles = (theme: Theme) => ({
  dateRangePickerContainer: {
    width: theme.spacing(60),
  },
})

const useStyles = makeStyles(styles)

const InvoiceBatchView: React.FunctionComponent<{
  batches: readonly InvoiceBatch[]
  custom: boolean
  setIsUsingCustom: (custom: boolean) => void
  onDatesChange: (change: {
    startDate: moment.Moment | null
    endDate: moment.Moment | null
  }) => void
}> = ({ batches, custom, setIsUsingCustom, onDatesChange }) => {
  const [selected, setSelected] = useState<InvoiceBatch>()
  useEffect(() => {
    if (custom && !selected) {
      return
    }
    if (!custom) {
      return
    }
    setSelected(undefined)
  }, [custom, selected])

  const reverseChronological = batches.sortStable((b, a) =>
    a.start.unix() !== b.start.unix() ? a.start.diff(b.start) : a.end.diff(b.end)
  )
  const included: InvoiceBatch[] = []
  reverseChronological.forEach((batch) => {
    if (!included.length) {
      included.push(batch)
      return
    }
    if (included.length >= 3) {
      return
    }
    const lastIncluded = included[included.length - 1]
    if (
      Math.abs(batch.start.diff(lastIncluded.start, "seconds")) >= (23 * 60 + 59) * 60 ||
      Math.abs(batch.end.diff(lastIncluded.end, "seconds")) >= (23 * 60 + 59) * 60
    ) {
      included.push(batch)
    }
  })

  return (
    <FormControl>
      <RadioGroup>
        {included.map((batch) => (
          <div key={batch.createdAt.unix()}>
            <FormControlLabel
              checked={selected?.createdAt.unix() === batch.createdAt.unix()}
              onClick={() => {
                setIsUsingCustom(false)
                setSelected(batch)
                onDatesChange({
                  startDate: batch.start,
                  endDate: batch.end,
                })
              }}
              value={batch.createdAt.unix()}
              control={<Radio />}
              label={`${batch.start.toDate().toLocaleDateString()} - ${batch.end
                .toDate()
                .toLocaleDateString()}`}
            />
          </div>
        ))}
        <div>
          <FormControlLabel
            checked={custom}
            onClick={() => {
              setIsUsingCustom(true)
            }}
            control={<Radio />}
            label={"Other date range"}
          />
        </div>
      </RadioGroup>
    </FormControl>
  )
}

export const ReportDateRangePicker: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const { data: batches } = useInvoiceBatches()
  const [isUsingCustom, setIsUsingCustom] = useState(false)
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const [startDate, setStartDate] = useState<Moment | null>(null)
  const [endDate, setEndDate] = useState<Moment | null>(null)
  const [didStartLoad, setDidStartLoad] = useState<{ from: Moment; to: Moment } | null>(null)
  const { data: timeZone } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const loadingInvoices = true
  const invoiceCount = 0
  useEffect(() => {
    if (
      !startDate ||
      !endDate ||
      (didStartLoad?.from.unix() === startDate.unix() && didStartLoad.to.unix() === endDate.unix())
    ) {
      return
    }
    setDidStartLoad({ from: startDate, to: endDate })
    console.log("pretending to load invoices in range", {
      startDate: startDate.toISOString(true),
      endDate: endDate.toISOString(true),
    })
  }, [startDate, endDate, didStartLoad])

  useLoadingOverlayEffect("report-date-range-picker-awaiting-invoice-stubs", {
    loadingInvoices: loadingInvoices && !!startDate && !!endDate,
  })
  useLoadingEffect("awaiting Kooptian time zone attribute for date range picker", {
    loadingTimeZone: !timeZone,
  })

  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || moment(timeZone).startOf("month")
    } else {
      return startDate || moment(timeZone).startOf("month")
    }
  }
  const proceed = useCallback(() => {
    if (!startDate || !endDate) {
      return
    }
    const path =
      router.asPath.indexOf("#") >= 0
        ? router.asPath.slice(0, router.asPath.indexOf("#"))
        : router.asPath
    router.push(`${path}${hashFromDates({ from: startDate, to: endDate })}`).then()
  }, [startDate, endDate, router.asPath])

  return (
    <Gv spacious>
      <Gh>
        <Typography variant={"h6"}>Select Billing Cycle</Typography>
      </Gh>
      {!!batches?.length && (
        <Gh>
          <InvoiceBatchView
            batches={batches}
            custom={isUsingCustom}
            setIsUsingCustom={(custom) => {
              if (custom) {
                setStartDate(moment(timeZone).startOf("month"))
                setEndDate(null)
              }
              setIsUsingCustom(custom)
            }}
            onDatesChange={({ startDate, endDate }) => {
              setStartDate(startDate)
              setEndDate(endDate)
            }}
          />
        </Gh>
      )}
      <Collapse in={isUsingCustom}>
        <Gh>
          <div className={classes.dateRangePickerContainer}>
            <Gh>
              {timeZone && (
                <DateRangePicker
                  openDirection={"up"}
                  initialVisibleMonth={initialVisibleMonth}
                  startDate={startDate}
                  endDate={endDate}
                  // start date and end date "ids" are actually labels that help with accessibility
                  startDateId="start_date_of_invoices_to_include"
                  endDateId="end_date_of_invoices_to_include"
                  onDatesChange={({ startDate, endDate }) => {
                    setStartDate(normalizeToYearMonthDate(startDate, timeZone, "start"))
                    setEndDate(normalizeToYearMonthDate(endDate, timeZone, "end"))
                  }}
                  focusedInput={focusedInput}
                  onFocusChange={(focusedInput) => {
                    setFocusedInput(focusedInput)
                  }}
                  numberOfMonths={1}
                  isOutsideRange={() => false}
                  small
                />
              )}
            </Gh>
          </div>
        </Gh>
      </Collapse>
      <Gh>
        <ContainedTextButton
          onClick={proceed}
          disabled={!startDate || !endDate || loadingInvoices || invoiceCount === 0}
        >
          Next
        </ContainedTextButton>
      </Gh>
    </Gv>
  )
}
