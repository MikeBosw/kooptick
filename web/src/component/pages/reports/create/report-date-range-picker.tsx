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
import { DEFAULT_TIME_ZONE, getNow, normalizeToYearMonthDate } from "../../../../lib/time/time"
import { useInvoicesInRangeInclusive } from "../../../../lib/data/report-ops"
import { ifPlural } from "../../../../lib/text/text"
import { InvoicesInRange, tally } from "../../../../lib/data/transform/report-transform"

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
        <div>
          <FormControlLabel
            checked={custom}
            onClick={() => {
              setIsUsingCustom(true)
            }}
            control={<Radio />}
            label={"Custom date range"}
          />
        </div>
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
      </RadioGroup>
    </FormControl>
  )
}

export const ReportDateRangePickerImpl: React.FunctionComponent<{
  setInvoicesInRange: (invoices: InvoicesInRange) => void
  timeZone: string
}> = ({ setInvoicesInRange, timeZone }) => {
  const classes = useStyles()
  const router = useRouter()
  const { data: batches } = useInvoiceBatches(timeZone)
  const [isUsingCustom, setIsUsingCustom] = useState(false)
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const [startDate, setStartDate] = useState<Moment | null>(null)
  const [endDate, setEndDate] = useState<Moment | null>(null)
  const [didStartLoad, setDidStartLoad] = useState<{
    from: Moment
    to: Moment
    when: Moment
  } | null>(null)
  const {
    result: { data: invoices, loading: loadingInvoices, error },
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
    fetchInvoices(startDate, endDate)
      .then((data) => console.info(data))
      .catch((e) => console.error(e))
  }, [startDate, endDate, didStartLoad])

  useLoadingOverlayEffect("report-date-range-picker-awaiting-invoice-stubs", {
    loadingInvoices:
      loadingInvoices &&
      !!startDate &&
      !!endDate &&
      !!didStartLoad?.when.isBefore(moment().subtract(750, "milliseconds")),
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

  const { activityCount, bookingCount, invoiceCount } = invoices
    ? tally(invoices)
    : { activityCount: 0, bookingCount: 0, invoiceCount: 0 }
  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || getNow(timeZone).startOf("month")
    } else {
      return startDate || getNow(timeZone).startOf("month")
    }
  }
  const reportSummaryText = () => {
    if (!startDate || !endDate) {
      return "The report will be created based on invoices in the range you select."
    }
    if (loadingInvoices || !didStartLoad) {
      return "Loading invoices."
    }
    if (error) {
      return `Error loading invoices: ${error.message}`
    }
    if (!bookingCount && !activityCount) {
      return "There are no bookings or other line items to report for this selection."
    }
    const oneBooking = bookingCount === 1
    const oneActivity = activityCount === 1
    return `${invoiceCount} invoice${ifPlural(invoiceCount, "s", "")}, ${bookingCount} booking${
      oneBooking ? "" : "s"
    }, and ${activityCount} ${oneActivity ? "activity" : "activities"} in this date range.`
  }

  return (
    <Gv spacious>
      <Gh>
        <Typography variant={"h6"}>Select Billing Cycle / Date Range</Typography>
      </Gh>
      {!!timeZone && !!batches?.length && (
        <Gh>
          <InvoiceBatchView
            timeZone={timeZone}
            batches={batches}
            custom={isUsingCustom}
            setIsUsingCustom={(custom) => {
              if (custom) {
                setStartDate(getNow(timeZone).startOf("month"))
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
          onClick={() => {
            if (!invoices) {
              return
            }
            setInvoicesInRange(invoices)
            proceed()
          }}
          disabled={!startDate || !endDate || loadingInvoices || invoiceCount === 0}
        >
          Next
        </ContainedTextButton>
      </Gh>
    </Gv>
  )
}

export const ReportDateRangePicker: React.FunctionComponent<{
  setInvoicesInRange: (invoices: InvoicesInRange) => void
}> = ({ setInvoicesInRange }) => {
  const { data: timeZoneMaybe } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  useLoadingEffect("awaiting Kooptian time zone attribute for date range picker", {
    loadingTimeZone: !timeZoneMaybe,
  })
  if (!timeZoneMaybe) {
    return null
  }
  return (
    <ReportDateRangePickerImpl setInvoicesInRange={setInvoicesInRange} timeZone={timeZoneMaybe} />
  )
}
