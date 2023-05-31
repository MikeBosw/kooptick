import React, { useEffect, useState } from "react"
import makeStyles from "@mui/styles/makeStyles"
import Layout from "../../layout"
import Gv from "../../grid/gv"
import {
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Collapse,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Radio,
  RadioGroup,
  Theme,
  Typography,
} from "@mui/material"
import { DateRangePicker } from "react-dates"
import moment, { Moment } from "moment"
import Gh from "../../grid/gh"
import ContainedIconButton from "../../contained-icon-button"
import { CloudDownload } from "@mui/icons-material"
import Client from "../../../entity/client"
import { KooptianClients, useClientStream } from "../../../lib/data/client-ops"
import { getClients } from "../../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../entity-render/client-render"
import EntityView from "../../entity-view/entity-view"
import { InvoiceBatch, useInvoiceBatches } from "../../../lib/data/invoice-ops"
import { useLoadingEffect } from "../../../lib/loading/loading-context"
import InvoiceComposite from "../../../entity/invoice-composite"
import download from "../../../lib/download/download"
import ActivityComposite from "../../../entity/activity-composite"
import { toReport } from "../../../lib/report/report"
import BookingComposite from "../../../entity/booking-composite"
import { KtLink } from "../../kt-link"
import { FeatureRow } from "../../feature-row"
import { useInvoicesHeavy } from "../../../lib/data/report-ops"

/*
  Prior to REPORTABILITY_CUTOFF we don't have a very nicely defined notion distinguishing between
  the Real Actual invoice used for a given billing cycle and a draft that got discarded, apart
  from the deletion flag, which Kooptians may or may not use in a consistent manner as it might be
  confused with the archival flag. So we'll infer it.

  After REPORTABILITY_CUTOFF all invoices are given a "reportable" boolean value, and we require the
  Kooptian to specify it when archiving an invoice.
 */
const REPORTABILITY_CUTOFF = moment.unix(1685445986)

const styles = (theme: Theme) => ({
  dateRangePickerContainer: {
    width: theme.spacing(60),
  },
  shortTableBody: {
    height: "30vh",
  },
  featureRow: {},
  featureRowInnards: {
    width: "100%",
  },
  conflictResolvedBoop: {
    padding: "5px 6px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    border: "1px solid rgb(0, 0, 0, 0.05)",
    background: theme.palette.primary.main,
    color: "white",
  },
  conflictBoop: {
    padding: "5px 6px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    border: "1px solid rgb(0, 0, 0, 0.05)",
    background: theme.palette.secondary.main,
    color: "white",
  },
})

const useStyles = makeStyles(styles)

function getInitialStartDate() {
  return (moment().date() < 5 ? moment().subtract(1, "month") : moment()).startOf("month")
}

function getBookingsBetween(i: InvoiceComposite, startDate: Moment, endDate: Moment) {
  return i.bookings.filter((b) => {
    if (moment(b.startTs).isBetween(startDate, endDate)) {
      return true
    }
    return (
      moment(b.startTs).toDate().toLocaleDateString() === startDate.toDate().toLocaleDateString()
    )
  })
}

function getActivitiesBetween(i: InvoiceComposite, startDate: Moment, endDate: Moment) {
  return i.activities.filter((a) => moment(a.happenedTs).isBetween(startDate, endDate))
}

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

type InvoiceConflict = {
  invoice: InvoiceComposite
  competitors: Map<string, InvoiceComposite>
  bestCandidate: InvoiceComposite | null
}

const detectConflicts = (
  invoicesSelected: readonly InvoiceComposite[],
  startDate: Moment,
  endDate: Moment
): readonly InvoiceConflict[] => {
  const invoicesByBooking = new Map<string, InvoiceComposite[]>()
  invoicesSelected.forEach((invoice) => {
    const bookingsInInvoice = getBookingsBetween(invoice, startDate, endDate)
    bookingsInInvoice.forEach((booking) => {
      const invoices = invoicesByBooking.get(booking.id)
      if (!invoices) {
        invoicesByBooking.set(booking.id, [invoice])
        return
      }
      invoices.push(invoice)
    })
  })
  const conflicts: Map<string, InvoiceConflict> = new Map()
  Array.from(invoicesByBooking.values()).map((invoices) => {
    if (invoices.length > 1) {
      invoices.forEach((invoice) => {
        const conflict = conflicts.get(invoice.id) || {
          invoice,
          competitors: new Map(),
          bestCandidate: null,
        }
        invoices
          .filter((competitor) => competitor.id !== invoice.id)
          .forEach((competitor) => conflict.competitors.set(competitor.id, competitor))
        if (conflict.competitors.size === 1) {
          conflict.bestCandidate = invoices.sortStable((a, b) => a.date - b.date)[0]
        } else {
          conflict.bestCandidate = null
        }
        conflicts.set(invoice.id, conflict)
      })
    }
  })
  return Array.from(conflicts.values())
}

const ReportsPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const { data: invoicesUnfiltered, loading: loadingInvoices } = useInvoicesHeavy(
    "excludeDeleted",
    {}
  )
  const { data: batches } = useInvoiceBatches()
  const [startDate, setStartDateImpl] = useState<Moment | null>(getInitialStartDate())
  const [endDate, setEndDateImpl] = useState<Moment | null>(null)
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const [clientsSelected, setSelectedClients] = useState<ReadonlyArray<Client>>([])
  const [didAutoSelectClients, setDidAutoSelectClients] = useState(false)
  const [excludedInvoiceIds, setExcludedInvoiceIds] = useState<ReadonlySet<string>>(new Set())
  console.log("number of invoices all time: ", invoicesUnfiltered?.invoices.length)
  useLoadingEffect("reports-page-loading", { loadingInvoices })
  const invoices = invoicesUnfiltered?.invoices.filter((i) => {
    return i.reportable && (i.bookings.length || i.activities.length)
  })
  const clientIds = new Set(invoices?.map((i) => i.client.id) || [])
  useEffect(() => {
    if (!clientIds.size || didAutoSelectClients) {
      return
    }
    setSelectedClients(invoices?.map((i) => i.client) || [])
    setDidAutoSelectClients(true)
  }, [clientIds, didAutoSelectClients])
  const [isUsingCustom, setIsUsingCustom] = useState(false)
  const startEdge = startDate?.startOf("day")
  const endEdge = endDate?.endOf("day")
  const invoicesPreConflictCheck = invoices?.filter((i) => {
    if (!startEdge || !endEdge) {
      return false
    }
    const isClientSelected = clientsSelected.find((c) => c.id === i.client.id)
    const isBookingSelected = getBookingsBetween(i, startEdge, endEdge).length
    const isActivitySelected = getActivitiesBetween(i, startEdge, endEdge).length
    return isClientSelected && (isBookingSelected || isActivitySelected)
  })
  const conflicts =
    (invoicesPreConflictCheck &&
      startDate &&
      endDate &&
      detectConflicts(invoicesPreConflictCheck, startDate, endDate)) ??
    []
  const invoicesSelected = invoicesPreConflictCheck?.filter((i) => !excludedInvoiceIds.has(i.id))
  const conflictsAfterExclusion =
    invoicesSelected &&
    startDate &&
    endDate &&
    detectConflicts(invoicesSelected, startDate, endDate)
  const [didSetExcludedTo, setDidSetExcludedTo] = useState<boolean>(false)
  useEffect(() => {
    if (didSetExcludedTo || !startEdge || !endEdge) {
      return
    }
    const excluded = new Set<string>()
    conflicts.forEach((conflict) => {
      if (conflict.bestCandidate && conflict.bestCandidate.id !== conflict.invoice.id) {
        excluded.add(conflict.bestCandidate.id)
      }
    })
    setExcludedInvoiceIds(excluded)
    setDidSetExcludedTo(true)
  }, [didSetExcludedTo, startEdge, endEdge, clientsSelected])

  if (
    invoicesUnfiltered === undefined ||
    invoices === undefined ||
    invoicesPreConflictCheck === undefined ||
    invoicesSelected === undefined ||
    conflictsAfterExclusion === undefined ||
    conflictsAfterExclusion === null ||
    batches === undefined
  ) {
    return <span />
  }
  const setStartDate = (date: Moment | null) => {
    setStartDateImpl(date)
    setExcludedInvoiceIds(new Set())
    setDidSetExcludedTo(false)
  }
  const setEndDate = (date: Moment | null) => {
    setEndDateImpl(date)
    setExcludedInvoiceIds(new Set())
    setDidSetExcludedTo(false)
  }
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
      !startDate && "a billing cycle",
      !endDate && "a billing cycle",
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
          <CardHeader title={"Multi-Invoice Report"} subheader={"What should be included?"} />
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
              <div />
              <Gh>
                <Typography variant={"h6"}>Billing Cycle</Typography>
              </Gh>
              {!!batches?.length && (
                <Gh>
                  <InvoiceBatchView
                    batches={batches}
                    custom={isUsingCustom}
                    setIsUsingCustom={(custom) => {
                      if (custom) {
                        setStartDate(moment().startOf("month"))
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
              </Collapse>
              <Collapse in={!!conflicts.length}>
                <Gv>
                  <Gh>
                    <Typography variant={"h6"}>Conflicts</Typography>
                  </Gh>
                  <Gh>
                    <Typography>
                      The following invoices share one or more bookings in common.
                    </Typography>
                  </Gh>
                  <span />
                  <Gh>
                    {conflictsAfterExclusion.length === 0 ? (
                      <div className={classes.conflictResolvedBoop}>
                        <Gh>
                          <Typography>All conflicts have been resolved.</Typography>
                        </Gh>
                      </div>
                    ) : (
                      <div className={classes.conflictBoop}>
                        <Gh>
                          <Typography>Some bookings will be counted more than once.</Typography>
                        </Gh>
                      </div>
                    )}
                  </Gh>
                  <div />
                  <Gh>
                    <div
                      style={{
                        boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
                        minWidth: "25em",
                      }}
                    >
                      <Gv squish>
                        {conflicts.map(({ invoice, competitors }, index) => (
                          <span key={invoice.id}>
                            <FeatureRow
                              mode={index % 2 === 0 ? "a" : "b"}
                              className={classes.featureRow}
                            >
                              <div className={classes.featureRowInnards}>
                                <Gh spread>
                                  <Gv squish>
                                    <Typography variant={"body2"}>
                                      <KtLink href={`/invoices/${invoice.id}`}>
                                        {invoice.name}
                                      </KtLink>
                                      &nbsp;{`for ${invoice.client.name}`}
                                    </Typography>
                                    <Typography variant={"caption"}>
                                      Conflicts with{" "}
                                      {Array.from(competitors.values())
                                        .map((c) => c.name)
                                        .join(", ")}
                                    </Typography>
                                  </Gv>
                                  <div style={{ width: "2em" }} />
                                  <span>
                                    <FormControlLabel
                                      control={
                                        <Checkbox
                                          checked={!excludedInvoiceIds.has(invoice.id)}
                                          onClick={() => {
                                            if (excludedInvoiceIds.has(invoice.id)) {
                                              const copy = new Set(excludedInvoiceIds)
                                              copy.delete(invoice.id)
                                              setExcludedInvoiceIds(copy)
                                            } else {
                                              setExcludedInvoiceIds(
                                                new Set(excludedInvoiceIds).add(invoice.id)
                                              )
                                            }
                                          }}
                                        />
                                      }
                                      label={
                                        <Typography variant={"body2"}>Include anyway</Typography>
                                      }
                                    />
                                  </span>
                                </Gh>
                              </div>
                            </FeatureRow>
                          </span>
                        ))}
                      </Gv>
                    </div>
                  </Gh>
                  <div />
                  <Gh>
                    <Typography>
                      {conflictsAfterExclusion.length === 0
                        ? "You can still make changes before continuing."
                        : "You may want to modify something before continuing."}
                    </Typography>
                  </Gh>
                </Gv>
              </Collapse>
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
