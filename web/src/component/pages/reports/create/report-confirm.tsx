import React, { useEffect, useState } from "react"
import moment, { Moment } from "moment/moment"
import ExpandMoreIcon from "@mui/icons-material/ExpandMore"
import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import Client from "../../../../entity/client"
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Checkbox,
  Collapse,
  Divider,
  FormControlLabel,
  Theme,
  Typography,
} from "@mui/material"
import makeStyles from "@mui/styles/makeStyles"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import { FeatureRow } from "../../../feature-row"
import { KtLink } from "../../../kt-link"
import InvoiceComposite from "../../../../entity/invoice-composite"
import {
  extractInvoiceIds,
  InvoicesInRange,
  tallyInvoices,
} from "../../../../lib/data/transform/report-transform"
import { useInvoicesHeavy } from "../../../../lib/data/report-ops"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import { areArraysEqual } from "@mui/base"
import ContainedIconButton from "../../../contained-icon-button"
import { ifPlural } from "../../../../lib/text/text"
import { ReactState } from "../../../../lib/reacting/reacting"
import { CloudDownload } from "@mui/icons-material"
import download from "../../../../lib/download/download"
import { toReport } from "../../../../lib/report/report"
import BookingComposite from "../../../../entity/booking-composite"
import ActivityComposite from "../../../../entity/activity-composite"
import ContainedTextButton from "../../../contained-text-button"

const styles = (theme: Theme) => ({
  featureRowInnards: {
    width: "100%",
  },
  conflictResolvedBoop: {
    padding: "5px 6px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0)",
  },
  conflictBoop: {
    padding: "5px 6px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    background: theme.palette.secondary.main,
    color: "white",
  },
})

const useStyles = makeStyles(styles)

type InvoiceConflict = {
  invoice: InvoiceComposite
  competitors: Map<string, InvoiceComposite>
  bestCandidate: InvoiceComposite | null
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

const ConflictView: React.FunctionComponent<{
  invoices: readonly InvoiceComposite[] | undefined
  clients: readonly Client[]
  dates: { from: Moment; to: Moment }
  invoiceExclusion: ReactState<Set<string>>
}> = ({
  invoices,
  clients,
  dates: { from: startDate, to: endDate },
  invoiceExclusion: { value: excludedInvoiceIds, setValue: setExcludedInvoiceIds },
}) => {
  const classes = useStyles()
  const [didSetExcludedTo, setDidSetExcludedTo] = useState<{
    startDate: Moment
    endDate: Moment
    clients: string[]
    invoices: string[]
  }>()
  const invoicesPreConflictCheck = invoices?.filter((i) => {
    if (!startDate || !endDate) {
      return false
    }
    const isClientSelected = clients.find((c) => c.id === i.client.id)
    const isBookingSelected = getBookingsBetween(i, startDate, endDate).length
    const isActivitySelected = getActivitiesBetween(i, startDate, endDate).length
    return isClientSelected && (isBookingSelected || isActivitySelected)
  })
  const conflicts =
    (invoicesPreConflictCheck &&
      startDate &&
      endDate &&
      detectConflicts(invoicesPreConflictCheck, startDate, endDate)) ??
    []
  useEffect(() => {
    if (
      didSetExcludedTo &&
      didSetExcludedTo.startDate === startDate &&
      didSetExcludedTo.endDate === endDate &&
      areArraysEqual(
        didSetExcludedTo.clients.sort(),
        Array.from(clients.map((c) => c.id)).sort()
      ) &&
      areArraysEqual(
        didSetExcludedTo.invoices.sort(),
        Array.from((invoices || []).map((c) => c.id)).sort()
      )
    ) {
      console.log("not setting excluded cuz already did for", {
        didSetExcludedTo,
        startDate,
        endDate,
        clients,
      })
      return
    }
    const excluded = new Set<string>()
    conflicts.forEach((conflict) => {
      if (conflict.bestCandidate && conflict.bestCandidate.id !== conflict.invoice.id) {
        excluded.add(conflict.bestCandidate.id)
      }
    })
    setDidSetExcludedTo({
      startDate,
      endDate,
      clients: clients.map((c) => c.id),
      invoices: invoices?.map((i) => i.id) || [],
    })
    setExcludedInvoiceIds(excluded)
  }, [didSetExcludedTo, startDate, endDate, clients, conflicts])
  const invoicesSelected = invoicesPreConflictCheck?.filter((i) => !excludedInvoiceIds.has(i.id))
  const conflictsAfterExclusion =
    (invoicesSelected && detectConflicts(invoicesSelected, startDate, endDate)) || []
  const [expandConflicts, setExpandConflicts] = React.useState<boolean>(false)

  return (
    <Collapse in={!!invoices}>
      <Gv>
        <Gh>
          <Typography variant={"h6"}>Review Conflicts</Typography>
        </Gh>
        <span />
        <div style={{ width: "30em" }} />
        {!conflicts.length && (
          <Gh>
            <Typography>✅ &nbsp;There are no duplicate bookings in this report.</Typography>
          </Gh>
        )}
        {!!conflicts.length && (
          <Accordion
            expanded={expandConflicts}
            onChange={() => setExpandConflicts(!expandConflicts)}
          >
            <AccordionSummary
              expandIcon={
                <ContainedIconButton>
                  <ExpandMoreIcon />
                </ContainedIconButton>
              }
            >
              <Gh left>
                {conflictsAfterExclusion.length === 0 ? (
                  <Gh left>
                    <Typography>✅ &nbsp;All conflicts have been resolved</Typography>
                  </Gh>
                ) : (
                  <Gh left>
                    <Typography color={"error"}>
                      ❌ &nbsp;Some bookings will be counted more than once. &nbsp; &nbsp;
                    </Typography>
                  </Gh>
                )}
              </Gh>
            </AccordionSummary>
            <AccordionDetails>
              <Gv>
                <Divider />
                <Gh>
                  <Typography>
                    <u>These invoices had bookings in common.</u>
                  </Typography>
                </Gh>
                <Gh>
                  <Typography>Newer invoices were favored over older ones.</Typography>
                </Gh>
                <Gh>
                  <Typography>
                    {"You can change what's being included or leave things as-is."}
                  </Typography>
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
                          <FeatureRow mode={index % 2 === 0 ? "a" : "b"}>
                            <div className={classes.featureRowInnards}>
                              <Gh spread>
                                <Gv squish>
                                  <Typography variant={"body2"}>
                                    <KtLink href={`/invoices/${invoice.id}`}>{invoice.name}</KtLink>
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
                                    label={<Typography variant={"body2"}>Include?</Typography>}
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
              </Gv>
            </AccordionDetails>
          </Accordion>
        )}
      </Gv>
    </Collapse>
  )
}

const DownloadIt: React.FunctionComponent<{
  dates: { from: Moment; to: Moment }
  invoices: readonly InvoiceComposite[]
  goBack: () => void
}> = ({ dates: { from: startDate, to: endDate }, invoices, goBack }) => {
  const downloadReport = () => {
    const bookingsSelected: BookingComposite[] = invoices
      .map((i) => (startDate && endDate && getBookingsBetween(i, startDate, endDate)) || [])
      .reduce((a, b) => a.concat(b), [])
    const activitiesSelected: ActivityComposite[] = invoices
      .map((i) => (startDate && endDate && getActivitiesBetween(i, startDate, endDate)) || [])
      .reduce((a, b) => a.concat(b), [])
    const report = toReport(invoices, bookingsSelected, activitiesSelected)
    const header = report.headers.map((h) => h.label.replaceAll("\t", "")).join("\t")
    const rows = report.rows.map((r) =>
      report.headers.map((h) => r[h.column].replaceAll("\t", "")).join("\t")
    )
    const csv = [header, rows.join("\n")].join("\n") + "\n"
    console.log("downloading:", csv)
    download(
      new Blob([csv]),
      `report-${startDate.format("YYYY-MM-DD")}-through-${endDate.format("YYYY-MM-DD")}.tsv`
    )
  }

  return (
    <Gh>
      <ContainedTextButton onClick={goBack} color={"secondary"}>
        <Gh>
          <Gv squish>
            <span style={{ position: "relative", top: "3px" }}>
              <ArrowBackIcon />
            </span>
          </Gv>
          <div>Back</div>
          <span />
        </Gh>
      </ContainedTextButton>
      <ContainedTextButton onClick={downloadReport} disabled={!invoices.length} color={"primary"}>
        <Gh>
          <span />
          <div>Download</div>
          <Gv squish>
            <span style={{ position: "relative", top: "3px" }}>
              <CloudDownload />
            </span>
          </Gv>
          <span />
        </Gh>
      </ContainedTextButton>
    </Gh>
  )
}

export const ReportConfirmView: React.FunctionComponent<{
  invoicesInRange: InvoicesInRange
  dates: { from: Moment; to: Moment }
  clients: readonly Client[]
  back: () => void
}> = ({ invoicesInRange, dates, clients, back }) => {
  const { alerter } = useAlerts()
  const { invoiceIds } = extractInvoiceIds(invoicesInRange, clients)
  const { data } = useInvoicesHeavy("excludeDeleted", {
    id: {
      _in: Array.from(invoiceIds),
    },
  })
  const [excludedInvoiceIds, setExcludedInvoiceIds] = useState<Set<string>>(new Set())
  useEffect(() => {
    console.log(
      "loaded",
      data?.invoices.length,
      "invoice(s)",
      { invoices: data?.invoices },
      " using",
      {
        where: {
          id: {
            _in: Array.from(invoiceIds),
          },
        },
      }
    )
  })

  const { activityCount, bookingCount, invoiceCount } = tallyInvoices(
    data?.invoices ?? [],
    excludedInvoiceIds
  )
  const reportSummaryText = () => {
    if (!data) {
      return "Loading bookings and activity."
    }
    if (!bookingCount && !activityCount) {
      return "There are no bookings or other line items to report for this selection."
    }
    const oneBooking = bookingCount === 1
    const oneActivity = activityCount === 1
    return `${invoiceCount} invoice${ifPlural(invoiceCount, "s", "")}, ${bookingCount} booking${
      oneBooking ? "" : "s"
    }, and ${activityCount} line item${oneActivity ? "" : "s"} will be included.`
  }
  const idsMissing = new Set(invoiceIds)
  data?.invoices.forEach((i) => idsMissing.delete(i.id))
  if (data && idsMissing.size > 0) {
    console.error("missing these invoice ids:", { idsMissing })
    alerter.alertAdmin(
      "error",
      "Report generation expected to include certain invoices that got somehow omitted",
      {
        idsMissing: Array.from(idsMissing),
        dates: { from: dates.from.toISOString(true), to: dates.to.toISOString(true) },
      }
    )
  }

  return (
    <Gv spacious>
      <Gh>
        <ConflictView
          clients={clients}
          invoices={data?.invoices}
          dates={dates}
          invoiceExclusion={{ value: excludedInvoiceIds, setValue: setExcludedInvoiceIds }}
        />
      </Gh>
      <Gh>
        <Typography>{reportSummaryText()}</Typography>
      </Gh>
      <Gh>
        <DownloadIt
          goBack={back}
          dates={dates}
          invoices={data?.invoices.filter((i) => !excludedInvoiceIds.has(i.id)) || []}
        />
      </Gh>
    </Gv>
  )
}
