import React from "react"
import moment, { Moment } from "moment/moment"
import Client from "../../../../entity/client"
import { Checkbox, Collapse, FormControlLabel, Theme, Typography } from "@mui/material"
import makeStyles from "@mui/styles/makeStyles"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import { FeatureRow } from "../../../feature-row"
import { KtLink } from "../../../kt-link"
import InvoiceComposite from "../../../../entity/invoice-composite"

const styles = (theme: Theme) => ({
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

const ConflictView: React.FunctionComponent = () => {
  const classes = useStyles()
  const conflicts: readonly InvoiceConflict[] = []
  const conflictsAfterExclusion: readonly InvoiceConflict[] = []
  const [excludedInvoiceIds, setExcludedInvoiceIds] = React.useState<Set<string>>(new Set())

  return (
    <Collapse in={!!conflicts.length}>
      <Gv>
        <Gh>
          <Typography variant={"h6"}>Conflicts</Typography>
        </Gh>
        <Gh>
          <Typography>The following invoices share one or more bookings in common.</Typography>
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
                            label={<Typography variant={"body2"}>Include anyway</Typography>}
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
  )
}

export const ReportConfirmView: React.FunctionComponent<{
  dates: { from: Moment; to: Moment }
  clients: readonly Client[]
}> = () => {
  return (
    <Gv spacious>
      <Gh>
        <Typography variant={"h6"}>Confirm Report Details</Typography>
        <ConflictView />
      </Gh>
    </Gv>
  )
}
