import React, { useEffect, useRef, useState } from "react"
import { Moment } from "moment/moment"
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
  LinearProgress,
  List,
  ListItem,
  Radio,
  RadioGroup,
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
  ReportInvoiceTally,
} from "../../../../lib/data/transform/report-transform"
import { useInvoicesHeavy } from "../../../../lib/data/report-ops"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import { areArraysEqual } from "@mui/base"
import ContainedIconButton from "../../../contained-icon-button"
import { ifPlural, pl, toSentenceCase } from "../../../../lib/text/text"
import { ReactState } from "../../../../lib/reacting/reacting"
import {
  CheckCircleSharp,
  CloudDownload,
  DoubleArrowSharp,
  RadioButtonUncheckedSharp,
} from "@mui/icons-material"
import {
  downloadReport,
  getActivities,
  getBookings,
  NO_REPORT_PROGRESS,
  ReportOptions,
  ReportProgress,
  tallyInvoices,
} from "../../../../lib/report/report"
import ContainedTextButton from "../../../contained-text-button"
import { useTheme } from "@mui/styles"
import CancelIcon from "@mui/icons-material/Cancel"
import { sleep } from "../../../../lib/async/async"
import { centsToMoneyStringUnadorned } from "../../../../lib/money/money"
import { useLoadingOverlayEffect } from "../../../../lib/loading/loading-context"
import { AUTH0_BYPASS, IMPERSONATION_DEBUG_MODE } from "../../../../lib/auth/auth-dev"
import { Currency, USD } from "../../../../lib/money/currency"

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

const ReportPhaseListItem: React.FunctionComponent<{
  phase: number
  currentPhase: number
  maxProgress: number
  currentProgress: number
  text: string
}> = ({ phase, currentPhase, text, currentProgress, maxProgress }) => {
  const theme = useTheme()
  return (
    <ListItem style={{ minWidth: "24em" }}>
      <Gv>
        <Gh left>
          <div />
          <div />
          <Gh left>
            {currentPhase > phase ? (
              <CheckCircleSharp color={"primary"} />
            ) : currentPhase == phase ? (
              <DoubleArrowSharp color={"secondary"} />
            ) : (
              <RadioButtonUncheckedSharp />
            )}
            <Typography
              color={
                currentPhase < phase
                  ? theme.palette.grey.A700
                  : currentPhase > phase
                    ? "primary"
                    : "secondary"
              }
            >
              {text}
            </Typography>
          </Gh>
        </Gh>
        <LinearProgress variant={"determinate"} value={(currentProgress / maxProgress) * 100} />
      </Gv>
    </ListItem>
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
    const bookingsInInvoice = getBookings(invoice)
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

const ConflictReview: React.FunctionComponent<{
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
    const isBookingSelected = getBookings(i).length
    const isActivitySelected = getActivities(i).length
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

let isPageUnmounting = false

const DownloadIt: React.FunctionComponent<{
  dates: { from: Moment; to: Moment }
  invoices: readonly InvoiceComposite[]
  currency: Currency
  tally: ReportInvoiceTally
  back: () => void
  bucketingState: ReactState<"owner" | "realty" | "item" | "quickbooks">
}> = ({
  dates: { from: startDate, to: endDate },
  invoices,
  currency,
  back,
  tally: { buckets },
  bucketingState,
}) => {
  const { alerter } = useAlerts()
  const progressRef = useRef<ReportProgress>()
  const shouldCancelRef = useRef<boolean>(false)
  const [progress, setProgress] = useState<ReportProgress>()
  const [mode, setMode] = useState<"csv" | "tsv">("csv")
  const { value: bucketing, setValue: setBucketing } = bucketingState
  const [cancelInProgress, setCancelInProgress] = useState(false)
  useEffect(() => {
    isPageUnmounting = false
    return () => {
      isPageUnmounting = true
    }
  })
  useEffect(() => {
    const interval = setInterval(() => {
      if (progressRef.current !== progress && !isPageUnmounting) {
        setProgress(progressRef.current)
      }
    }, 33)
    return () => clearInterval(interval)
  })

  const bucketCount = buckets.size
  const isCancelledFn = () => isPageUnmounting || shouldCancelRef.current
  const cancelDownload = () => {
    shouldCancelRef.current = true
    setCancelInProgress(true)
  }
  const startDownload = () => {
    if (isPageUnmounting) {
      return
    }
    if (!!progressRef.current && !progressRef.current.done) {
      return
    }
    progressRef.current = NO_REPORT_PROGRESS
    setProgress(NO_REPORT_PROGRESS)
    const go = async () => {
      try {
        await sleep(750)
        if (isPageUnmounting) {
          return
        }
        const options: ReportOptions =
          bucketing === "quickbooks"
            ? { kind: "quickbooks", mode: "excel", bucketing: "none" }
            : {
              kind: "simple",
              bucketing,
              mode,
            }
        await downloadReport(
          startDate,
          endDate,
          invoices,
          options,
          isCancelledFn,
          (update) => {
            if (isPageUnmounting) {
              return
            }
            progressRef.current = update(progressRef.current || NO_REPORT_PROGRESS)
          },
          currency
        )
        const progress = progressRef.current
        if (progress?.done) {
          if (progress.verification.totalOff > 1) {
            alerter.alertAdmin(
              "generated report had a discrepancy of 1 or more cents",
              JSON.stringify({
                progress,
                dates: {
                  from: startDate.toISOString(true),
                  to: endDate.toISOString(true),
                },
              })
            )
            alerter.tellKooptian(
              `Your report has been downloaded, but there may be a discrepancy of ${centsToMoneyStringUnadorned(
                USD,
                Math.abs(progress.verification.totalOff)
              )}. Kooptick has been notified of this discrepancy and will investigate it.`,
              "info"
            )
          } else {
            alerter.tellKooptian("Your report has been downloaded.", "info")
          }
        } else {
          alerter.tellKooptian("Your report was cancelled.", "info")
        }
      } catch (error) {
        alerter.alertAdmin(
          "failed to generate report",
          JSON.stringify({
            progress: progressRef.current,
            dates: { from: startDate.toISOString(true), to: endDate.toISOString(true) },
          }),
          error
        )
      } finally {
        progressRef.current = { ...NO_REPORT_PROGRESS, done: true }
        setProgress({ ...NO_REPORT_PROGRESS, done: true })
        shouldCancelRef.current = false
        setCancelInProgress(false)
      }
    }
    go().then()
    if (!AUTH0_BYPASS) {
      alerter.mentionToAdmin(
        "started generating report",
        JSON.stringify({
          dates: { from: startDate.toISOString(true), to: endDate.toISOString(true) },
        })
      )
    }
  }
  const currentPhase = !progress?.generation.bucketsComputed
    ? 0
    : progress.generation.bucketsComputed < bucketCount
      ? 1
      : progress.verification.invoiceNetsDone < invoices.length
        ? 2
        : progress.verification.payoutsDone < invoices.length
          ? 3
          : 4

  const underway = !!progress && !progress.done
  const bucketWord =
    bucketing !== "realty"
      ? pl(bucketing, bucketCount)
      : ifPlural(bucketCount, "properties", "property")
  return (
    <Gv>
      <div />
      <Gh>
        <Typography variant={"h6"}>Grouping Options</Typography>
      </Gh>
      <Gh>
        <RadioGroup>
          <FormControlLabel
            control={
              <Radio
                title={"Owner"}
                onClick={() => setBucketing("owner")}
                checked={bucketing === "owner"}
              />
            }
            label="One row per owner"
          />
          <FormControlLabel
            control={
              <Radio
                title={"Property"}
                onClick={() => setBucketing("realty")}
                checked={bucketing === "realty"}
              />
            }
            label="One row per property"
          />
          <FormControlLabel
            control={
              <Radio
                title={"None"}
                onClick={() => setBucketing("item")}
                checked={bucketing === "item"}
              />
            }
            label="One row per line item"
          />
          <FormControlLabel
            control={
              <Radio
                title={"QuickBooks Import"}
                onClick={() => setBucketing("quickbooks")}
                checked={bucketing === "quickbooks"}
              />
            }
            label="QuickBooks rows"
          />
        </RadioGroup>
      </Gh>
      <div />
      <Gh>
        <Typography variant={"h6"}>Formatting Options</Typography>
      </Gh>
      <Gh>
        <RadioGroup>
          <FormControlLabel
            control={
              <Radio
                title={"CSV"}
                onClick={() => setMode("csv")}
                checked={mode === "csv" && bucketing !== "quickbooks"}
                disabled={bucketing === "quickbooks"}
              />
            }
            label="CSV format (comma-delimited columns)"
          />
          <FormControlLabel
            control={
              <Radio
                title={"TSV"}
                onClick={() => setMode("tsv")}
                checked={mode === "tsv" && bucketing !== "quickbooks"}
                disabled={bucketing === "quickbooks"}
              />
            }
            label="TSV format (tab-delimited columns)"
          />
        </RadioGroup>
      </Gh>
      <Collapse in={underway}>
        {!!progress && (
          <Gv>
            <List>
              <Gh>
                <Typography variant={"h6"}>Generating...</Typography>
              </Gh>
              <ReportPhaseListItem
                phase={1}
                currentPhase={currentPhase}
                maxProgress={bucketCount}
                currentProgress={progress.generation.bucketsComputed}
                text={`Computed totals for ${progress.generation.bucketsComputed}/${bucketCount} ${bucketWord}`}
              />
              <ReportPhaseListItem
                phase={2}
                currentPhase={currentPhase}
                maxProgress={invoices.length}
                currentProgress={progress.verification.invoiceNetsDone}
                text={`Verified income for ${progress.verification.invoiceNetsDone}/${
                  invoices.length
                } invoice${ifPlural(invoices.length, "s", "")}`}
              />
              <ReportPhaseListItem
                phase={3}
                currentPhase={currentPhase}
                maxProgress={invoices.length}
                currentProgress={progress.verification.payoutsDone}
                text={`Verified payouts for ${progress.verification.payoutsDone}/${
                  invoices.length
                } invoice${ifPlural(invoices.length, "s", "")}`}
              />
            </List>
          </Gv>
        )}
      </Collapse>
      <Gh>
        <ContainedTextButton onClick={back} color={"secondary"}>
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
        <ContainedTextButton
          onClick={underway ? cancelDownload : startDownload}
          disabled={!invoices.length || isPageUnmounting || (underway && cancelInProgress)}
          color={"primary"}
        >
          <Gh>
            <span />
            <div>{underway ? "Cancel" : "Download"}</div>
            <Gv squish>
              <span style={{ position: "relative", top: "3px" }}>
                {underway ? <CancelIcon /> : <CloudDownload />}
              </span>
            </Gv>
            <span />
          </Gh>
        </ContainedTextButton>
      </Gh>
    </Gv>
  )
}

export const ReportConfirmView: React.FunctionComponent<{
  invoicesInRange: InvoicesInRange
  dates: { from: Moment; to: Moment }
  clients: readonly Client[]
  currency: Currency
  back: () => void
}> = ({ invoicesInRange, dates, clients, back, currency }) => {
  const [bucketing, setBucketing] = useState<"owner" | "realty" | "item" | "quickbooks">("owner")
  const { alerter } = useAlerts()
  const { invoiceIds } = extractInvoiceIds(invoicesInRange)
  const { data, error } = useInvoicesHeavy("excludeDeleted", {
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
  useLoadingOverlayEffect("report-confirm page awaiting bookings and activity", {
    loadingBookingsAndActivity: !data && !error,
  })
  const tally = tallyInvoices(
    data?.invoices ?? [],
    excludedInvoiceIds,
    bucketing === "quickbooks" ? "owner" : bucketing,
    dates.from,
    dates.to
  )
  const { activityCount, bookingCount, invoiceCount, error: tallyError } = tally
  useEffect(() => {
    if (!tallyError) {
      return
    }
    if (IMPERSONATION_DEBUG_MODE) {
      alerter.tellKooptian(`Failed to tally invoices. ${toSentenceCase(tallyError)}`, "warning")
    } else {
      alerter.alertAdmin(
        "failed to tally invoices - count validation failed",
        JSON.stringify({
          tallyError,
          dates: { from: dates.from.toISOString(true), to: dates.to.toISOString(true) },
        })
      )
    }
  }, [tallyError])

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
    }, and ${activityCount} ${oneActivity ? "activity" : "activities"} will be included.`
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
        <ConflictReview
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
          back={back}
          dates={dates}
          invoices={data?.invoices.filter((i) => !excludedInvoiceIds.has(i.id)) || []}
          currency={currency}
          tally={tally}
          bucketingState={{ value: bucketing, setValue: setBucketing }}
        />
      </Gh>
    </Gv>
  )
}
