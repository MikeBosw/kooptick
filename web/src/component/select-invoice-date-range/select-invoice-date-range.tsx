import moment, { Moment } from "moment"
import React, { Dispatch, SetStateAction, useState } from "react"
import Client from "../../entity/client"
import BookingComposite from "../../entity/booking-composite"
import { Card, CardContent, CardHeader, Theme, Typography } from "@mui/material"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { DateRangePicker } from "react-dates"
import ContainedTextButton from "../contained-text-button"
import makeStyles from "@mui/styles/makeStyles"
import { ifPlural } from "../../lib/text/text"

const styles = (theme: Theme) => ({
  createInvoicesCard: {
    minHeight: theme.spacing(35),
    width: theme.spacing(60),
  },
  dateRangePickerContainer: {
    width: theme.spacing(60),
  },
  createInvoicesCardContent: {
    minHeight: theme.spacing(20),
  },
})

const useStyles = makeStyles(styles)

export type SelectInvoiceDateRangeProps = {
  startDate: Moment | null
  endDate: Moment | null
  setStartDate: Dispatch<SetStateAction<Moment | null>>
  setEndDate: Dispatch<SetStateAction<Moment | null>>
  bookingsInRange: ReadonlyMap<Client, readonly BookingComposite[]>
  loading: boolean
}

export const SelectInvoiceDateRange: React.FunctionComponent<
  SelectInvoiceDateRangeProps & {
    onConfirm: () => void
    title: string
    subtitle?: string
    confirmButtonText: string
  }
> = ({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  bookingsInRange,
  loading,
  onConfirm,
  title,
  subtitle,
  confirmButtonText,
}) => {
  const classes = useStyles()
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || moment().startOf("month")
    } else {
      return startDate || moment().subtract(1, "week").startOf("month")
    }
  }
  const numBookings = Array.from(bookingsInRange)
    .map(([, b]) => b.length)
    .reduce((a, b) => a + b, 0)
  const selected = startDate && endDate

  return (
    <Card className={classes.createInvoicesCard}>
      <CardHeader title={title} subheader={subtitle} />
      <CardContent>
        <Gv>
          <span />
          <Gv spread className={classes.createInvoicesCardContent}>
            <Gh>
              {!selected && (
                <Typography>
                  {loading ? "Loading bookings..." : "Select a date range to continue."}
                </Typography>
              )}
              {selected && (
                <Typography>Invoices will be created for the following dates.</Typography>
              )}
            </Gh>
            <p />
            <Gh>
              <div className={classes.dateRangePickerContainer}>
                <Gh>
                  <DateRangePicker
                    openDirection={"up"}
                    withPortal
                    initialVisibleMonth={initialVisibleMonth}
                    startDate={startDate}
                    endDate={endDate}
                    // start date and end date "ids" are actually labels that help with accessibility
                    startDateId="start_date_of_invoices_to_include"
                    endDateId="end_date_of_invoices_to_include"
                    onDatesChange={({ startDate, endDate }) => {
                      setStartDate(startDate)
                      setEndDate(endDate)
                    }}
                    focusedInput={focusedInput}
                    onFocusChange={(focusedInput) => {
                      setFocusedInput(focusedInput)
                    }}
                    numberOfMonths={1}
                    isOutsideRange={() => false}
                    small
                    disabled={loading}
                  />
                </Gh>
              </div>
            </Gh>
            <p />
            {selected && (
              <Gh>
                <Typography>{`There ${ifPlural(
                  numBookings,
                  "are",
                  "is"
                )} ${numBookings} check-in${ifPlural(numBookings, "s")} or cancellation${ifPlural(
                  numBookings,
                  "s"
                )} in this date range.`}</Typography>
              </Gh>
            )}
            <p />
            <Gh>
              <ContainedTextButton onClick={onConfirm} color={"secondary"} disabled={loading}>
                {confirmButtonText}
              </ContainedTextButton>
            </Gh>
          </Gv>
        </Gv>
      </CardContent>
    </Card>
  )
}
