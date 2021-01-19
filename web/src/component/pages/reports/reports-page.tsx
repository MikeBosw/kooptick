import React, { useState } from "react"
import { makeStyles } from "@material-ui/core/styles"
import Layout from "../../layout"
import Gv from "../../grid/gv"
import { Card, CardContent, CardHeader, FormHelperText, Theme, Typography } from "@material-ui/core"
import { DateRangePicker } from "react-dates"
import moment, { Moment } from "moment"
import Gh from "../../grid/gh"
import ContainedIconButton from "../../contained-icon-button"
import { CloudDownload } from "@material-ui/icons"
import Client from "../../../entity/client"
import { KooptianClients, useClientStream } from "../../../lib/data/client-ops"
import { getClients } from "../../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../entity-render/client-render"
import EntityView from "../../entity-view/entity-view"
import { useInvoices } from "../../../lib/data/invoice-ops"
import { useLoadingEffect } from "../../../lib/loading/loading-context"
import InvoiceComposite from "../../../entity/invoice-composite"

const styles = (theme: Theme) => ({
  dateRangePickerContainer: {
    width: theme.spacing() * 60,
  },
})

const useStyles = makeStyles(styles)

function getInitialStartDate() {
  return (moment().date() < 5 ? moment().subtract(1, "month") : moment()).startOf("month")
}

function getBookingsBetween(i: InvoiceComposite, startDate: Moment, endDate: Moment) {
  return i.bookings.filter((b) => moment(b.booking.startTs).isBetween(startDate, endDate))
}

function getActivitiesBetween(i: InvoiceComposite, startDate: Moment, endDate: Moment) {
  return i.activities.filter((a) => moment(a.happenedTs).isBetween(startDate, endDate))
}

const ReportsPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const { data: invoices, loading: loadingInvoices } = useInvoices()
  const [startDate, setStartDate] = useState<Moment | null>(getInitialStartDate())
  const [endDate, setEndDate] = useState<Moment | null>(null)
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const [selectedClients, setSelectedClients] = useState<ReadonlyArray<Client>>([])
  useLoadingEffect("reports-page-loading", loadingInvoices, [loadingInvoices])

  if (!invoices) {
    return <span />
  }
  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || moment().startOf("month")
    } else {
      return startDate || moment().startOf("month")
    }
  }
  const isSelectionComplete = !!(selectedClients.length && startDate && endDate)
  const missingSelectionHelperText = () => {
    const missingSelectionFields = [
      !startDate && "a start date",
      !endDate && "an end date",
      !selectedClients.length && "one or more clients",
    ].filter((s) => !!s) as ReadonlyArray<string>
    let missingSelectionHelperText: string
    if (missingSelectionFields.length === 1) {
      missingSelectionHelperText = missingSelectionFields[0]
    } else if (missingSelectionFields.length === 2) {
      missingSelectionHelperText = missingSelectionFields.join(" and ")
    } else if (missingSelectionFields.length === 3) {
      missingSelectionHelperText = [
        missingSelectionFields.slice(0, 2).join(", "),
        `and ${missingSelectionFields[2]}`,
      ].join(", ")
    } else {
      missingSelectionHelperText = ""
    }
    return (
      missingSelectionHelperText &&
      `To download this report, first select ${missingSelectionHelperText}.`
    )
  }
  const invoicesSelected = invoices.invoices.filter((i) => {
    if (!startDate || !endDate) {
      return false
    }
    const isClientSelected = selectedClients.find((c) => c.id === i.client.id)
    const isBookingSelected = getBookingsBetween(i, startDate, endDate).length
    const isActivitySelected = getActivitiesBetween(i, startDate, endDate).length
    return isClientSelected && (isBookingSelected || isActivitySelected)
  })
  const bookingsSelected = invoicesSelected
    .map((i) => (startDate && endDate && getBookingsBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const activitiesSelected = invoicesSelected
    .map((i) => (startDate && endDate && getActivitiesBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const reportSummaryText = () => {
    if (!bookingsSelected.length && !activitiesSelected.length) {
      return "There are no bookings or other items to report for this selection."
    }
    const oneBooking = bookingsSelected.length === 1
    const oneActivity = activitiesSelected.length === 1
    return `There will be ${bookingsSelected.length} booking${oneBooking ? "" : "s"} and ${
      activitiesSelected.length
    } other item${oneActivity ? "" : "s"} in this report.`
  }

  return (
    <Layout restricted={true}>
      <Gv>
        <Card>
          <CardHeader title={"Download Report"} subheader={"What should be included?"} />
          <CardContent>
            <Gv spacious>
              <Gh>
                <Typography variant={"h6"}>Date Range</Typography>
              </Gh>
              <Gh>
                <div className={classes.dateRangePickerContainer}>
                  <Gh>
                    <DateRangePicker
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
                    />
                  </Gh>
                </div>
              </Gh>
              <span />
              <Gh>
                <Typography variant={"h6"}>Client(s)</Typography>
              </Gh>
              <EntityView<Client, KooptianClients>
                useStream={useClientStream}
                getEntities={getClients}
                embed
                fields={["firstName", "lastName", "email"]}
                meta={ClientRenderMeta.create()}
                selectionState={[
                  selectedClients,
                  (clients) => {
                    setSelectedClients(clients)
                  },
                ]}
              />
              <span />
              <span />
              <Gh>
                <FormHelperText>
                  {missingSelectionHelperText() || reportSummaryText() || <span>&nbsp;</span>}
                </FormHelperText>
              </Gh>
              <ContainedIconButton disabled={!isSelectionComplete} color={"secondary"}>
                <CloudDownload />
              </ContainedIconButton>
            </Gv>
          </CardContent>
        </Card>
      </Gv>
    </Layout>
  )
}

export default ReportsPage
