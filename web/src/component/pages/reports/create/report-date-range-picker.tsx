import React, { useCallback, useEffect, useState } from "react"
import { InvoiceBatch, useInvoiceBatches } from "../../../../lib/data/invoice-ops"
import { Moment } from "moment/moment"
import moment from "moment-timezone"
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
import { useInvoicesInRangeInclusive } from "../../../../lib/data/report-ops"
import { GetInvoicesInRangeQueryResult } from "../../../../generated/graphql"
import { ifPlural } from "../../../../lib/text/text"

const styles = (theme: Theme) => ({
  dateRangePickerContainer: {
    width: theme.spacing(60),
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1),
  },
})

const useStyles = makeStyles(styles)

const InvoiceBatchView: React.FunctionComponent<{
  timeZone: string
  batches: readonly InvoiceBatch[]
  custom: boolean
  setIsUsingCustom: (custom: boolean) => void
  onDatesChange: (change: {
    startDate: moment.Moment | null
    endDate: moment.Moment | null
  }) => void
}> = ({ timeZone, batches, custom, setIsUsingCustom, onDatesChange }) => {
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
  const toDisplay = included.map((batch) => ({
    ...batch,
    start: normalizeToYearMonthDate(batch.start, timeZone, "start"),
    end: normalizeToYearMonthDate(batch.end, timeZone, "end"),
  }))

  return (
    <FormControl>
      <RadioGroup>
        {toDisplay.map((batch) => (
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

function tally(invoices: GetInvoicesInRangeQueryResult["data"]): {
  invoiceCount: number
  bookingCount: number
  activityCount: number
} {
  const invoiceIdsForBookings =
    invoices?.invoice_bookings_dates_view?.map((invoice) => invoice.invoice_id) || []
  const invoiceIdsForActivities =
    invoices?.invoice_activities_dates_view?.map((invoice) => invoice.invoice_id) || []
  const invoiceCount = new Set(invoiceIdsForBookings.concat(invoiceIdsForActivities)).size
  const bookingCount = invoices?.invoice_bookings_dates_view_aggregate.aggregate?.count || 0
  const activityCount = invoices?.invoice_activities_dates_view_aggregate.aggregate?.count || 0
  return { invoiceCount, bookingCount, activityCount }
}

export const ReportDateRangePicker: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const { data: batches } = useInvoiceBatches()
  const [isUsingCustom, setIsUsingCustom] = useState(false)
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const [startDate, setStartDate] = useState<Moment | null>(null)
  const [endDate, setEndDate] = useState<Moment | null>(null)
  const [didStartLoad, setDidStartLoad] = useState<{
    from: Moment
    to: Moment
    when: Moment
  } | null>(null)
  const { data: timeZoneMaybe } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const {
    result: { data: invoices, loading: loadingInvoices },
    fetch: fetchInvoices,
  } = useInvoicesInRangeInclusive()
  useEffect(() => {
    if (
      !startDate ||
      !endDate ||
      (didStartLoad?.from.unix() === startDate.unix() && didStartLoad.to.unix() === endDate.unix())
    ) {
      return
    }
    setDidStartLoad({ from: startDate, to: endDate, when: moment() })
    console.log("loading invoices in range", {
      startDate: startDate.toISOString(true),
      endDate: endDate.toISOString(true),
    })
    fetchInvoices(startDate, endDate)
  }, [startDate, endDate, didStartLoad])

  useLoadingOverlayEffect("report-date-range-picker-awaiting-invoice-stubs", {
    loadingInvoices:
      loadingInvoices &&
      !!startDate &&
      !!endDate &&
      !!didStartLoad?.when.isBefore(moment().subtract(750, "milliseconds")),
  })
  useLoadingEffect("awaiting Kooptian time zone attribute for date range picker", {
    loadingTimeZone: !timeZoneMaybe,
  })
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

  if (!timeZoneMaybe) {
    return null
  }
  const timeZone = timeZoneMaybe
  const { activityCount, bookingCount, invoiceCount } = tally(invoices)
  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || moment.tz(timeZone).startOf("month")
    } else {
      return startDate || moment.tz(timeZone).startOf("month")
    }
  }
  const reportSummaryText = () => {
    if (!startDate || !endDate) {
      return "The report will be created based on invoices in the range you select."
    }
    if (loadingInvoices) {
      return "Loading invoices."
    }
    if (!bookingCount && !activityCount) {
      return "There are no bookings or other line items to report for this selection."
    }
    const oneBooking = bookingCount === 1
    const oneActivity = activityCount === 1
    return `${invoiceCount} invoice${ifPlural(invoiceCount, "s", "")}, ${bookingCount} booking${
      oneBooking ? "" : "s"
    }, and ${activityCount} line item${oneActivity ? "" : "s"} in this date range.`
  }

  return (
    <Gv spacious>
      <Gh>
        <Typography variant={"h6"}>Select Billing Cycle</Typography>
      </Gh>
      {!!timeZone && !!batches?.length && (
        <Gh>
          <InvoiceBatchView
            timeZone={timeZone}
            batches={batches}
            custom={isUsingCustom}
            setIsUsingCustom={(custom) => {
              if (custom) {
                setStartDate(moment().tz(timeZone).startOf("month"))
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
        <Typography variant={"body2"}>{reportSummaryText()}</Typography>
      </Gh>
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
