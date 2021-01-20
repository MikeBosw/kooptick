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
import download from "../../../lib/download/download"
import ActivityComposite from "../../../entity/activity-composite"
import { toReport } from "../../../lib/report/report"
import BookingComposite from "../../../entity/booking-composite"

const styles = (theme: Theme) => ({
  dateRangePickerContainer: {
    width: theme.spacing() * 60,
  },
  shortTableBody: {
    height: "30vh",
  },
})

const useStyles = makeStyles(styles)

function getInitialStartDate() {
  return (moment().date() < 5 ? moment().subtract(1, "month") : moment()).startOf("month")
}

function getBookingsBetween(i: InvoiceComposite, startDate: Moment, endDate: Moment) {
  return i.bookings.filter((b) => moment(b.startTs).isBetween(startDate, endDate))
}

function getActivitiesBetween(i: InvoiceComposite, startDate: Moment, endDate: Moment) {
  return i.activities.filter((a) => moment(a.happenedTs).isBetween(startDate, endDate))
}

const ReportsPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const { data: invoicesUnfiltered, loading: loadingInvoices } = useInvoices()
  const [startDate, setStartDate] = useState<Moment | null>(getInitialStartDate())
  const [endDate, setEndDate] = useState<Moment | null>(null)
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const [clientsSelected, setSelectedClients] = useState<ReadonlyArray<Client>>([])
  useLoadingEffect("reports-page-loading", loadingInvoices, [loadingInvoices])

  if (!invoicesUnfiltered) {
    return <span />
  }
  const invoices = invoicesUnfiltered.invoices.filter((i) => {
    return !i.archived && (i.bookings.length || i.activities.length)
  })
  const clientIds = new Set(invoices.map((i) => i.client.id))
  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || moment().startOf("month")
    } else {
      return startDate || moment().startOf("month")
    }
  }
  const isSelectionComplete = !!(clientsSelected.length && startDate && endDate)
  const missingSelectionHelperText = () => {
    const missingSelectionFields = [
      !startDate && "a start date",
      !endDate && "an end date",
      !clientsSelected.length && "one or more clients",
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
  const startEdge = startDate?.startOf("day")
  const endEdge = endDate?.endOf("day")
  const invoicesSelected = invoices.filter((i) => {
    if (!startEdge || !endEdge) {
      return false
    }
    const isClientSelected = clientsSelected.find((c) => c.id === i.client.id)
    const isBookingSelected = getBookingsBetween(i, startEdge, endEdge).length
    const isActivitySelected = getActivitiesBetween(i, startEdge, endEdge).length
    return isClientSelected && (isBookingSelected || isActivitySelected)
  })
  const bookingsSelected: BookingComposite[] = invoicesSelected
    .map((i) => (startEdge && endEdge && getBookingsBetween(i, startEdge, endEdge)) || [])
    .reduce((a, b) => a.concat(b), [])
  const activitiesSelected: ActivityComposite[] = invoicesSelected
    .map((i) => (startEdge && endEdge && getActivitiesBetween(i, startEdge, endEdge)) || [])
    .reduce((a, b) => a.concat(b), [])
  const reportSummaryText = () => {
    if (!bookingsSelected.length && !activitiesSelected.length) {
      return "There are no bookings or other line items to report for this selection."
    }
    const oneBooking = bookingsSelected.length === 1
    const oneActivity = activitiesSelected.length === 1
    return `There will be ${bookingsSelected.length} booking${oneBooking ? "" : "s"} and ${
      activitiesSelected.length
    } other line item${oneActivity ? "" : "s"} in this report.`
  }
  const createCsv = (): string => {
    const report = toReport(bookingsSelected, activitiesSelected)
    const header = report.headers.map((h) => h.label.replaceAll("\t", "")).join("\t")
    const rows = report.rows.map((r) =>
      report.headers.map((h) => r[h.column].replaceAll("\t", "")).join("\t")
    )
    const csv = [header, rows.join("\n")].join("\n")
    console.log("downloading:", csv)
    return csv
  }
  const downloadReport = () => {
    if (!startEdge || !endEdge) {
      return
    }
    download(
      new Blob([createCsv()]),
      `report-${startEdge.format("YYYY-MM-DD")}-through-${endEdge.format("YYYY-MM-DD")}.tsv`
    )
  }

  return (
    <Layout restricted={true}>
      <Gv>
        <Card>
          <CardHeader title={"Summary of Invoices"} subheader={"What should be included?"} />
          <CardContent>
            <Gv spacious>
              <Gh>
                <Typography variant={"h6"}>Client(s)</Typography>
              </Gh>
              <Gh>
                <Typography>These are all the clients with past invoice activity.</Typography>
              </Gh>
              <EntityView<Client, KooptianClients>
                tableProps={{ tableBodyClass: classes.shortTableBody }}
                useStream={useClientStream}
                getEntities={(d) => {
                  return getClients(d).filter((c) => clientIds.has(c.id))
                }}
                embed
                fields={["firstName", "lastName", "email"]}
                meta={ClientRenderMeta.create()}
                selectionState={[
                  clientsSelected,
                  (clients) => {
                    setSelectedClients(clients)
                  },
                ]}
              />
              <Gh>
                <Typography variant={"h6"}>Date Range</Typography>
              </Gh>
              <Gh>
                <div className={classes.dateRangePickerContainer}>
                  <Gh>
                    <DateRangePicker
                      openDirection={"up"}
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
                <FormHelperText>
                  {missingSelectionHelperText() || reportSummaryText() || <span>&nbsp;</span>}
                </FormHelperText>
              </Gh>
              <ContainedIconButton disabled={!isSelectionComplete} color={"secondary"}>
                <CloudDownload onClick={downloadReport} />
              </ContainedIconButton>
            </Gv>
          </CardContent>
        </Card>
      </Gv>
    </Layout>
  )
}

export default ReportsPage
