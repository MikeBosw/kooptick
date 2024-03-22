import React, { useEffect, useState } from "react"
import Gv from "../../../grid/gv"
import {
  computeInvoiceAmountCents,
  computeInvoicePayoutCents,
  computeNamedFees,
} from "../../../../lib/invoice/invoice-computation"
import { centsToMoneyString } from "../../../../lib/money/money"
import { pluralizeFee } from "../../../../entity/booking-valuation"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { Table, TableBody, TableCell, TableRow, Theme } from "@mui/material"

import makeStyles from "@mui/styles/makeStyles"
import Gh from "../../../grid/gh"
import { downloadPdf, toInvoicePdf } from "../../../../lib/pdf/pdf"
import { useKooptian } from "../../../../lib/auth/auth-context"
import { PictureAsPdf } from "@mui/icons-material"
import CardDescription from "../../../card-description"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import ContainedTextButton from "../../../contained-text-button"
import Confirm from "../../../confirm/confirm"
import { useRouter } from "next/router"
import { createEmptyKooptianPrefs } from "../../../../entity/kooptian-prefs"
import { be } from "../../../../lib/nulls"
import { toBase } from "../../../../entity/activity-composite"
import ActivityBase, { ActivityBaseMeta } from "../../../../entity/activity-base"
import { Routes } from "../../../../lib/route/route"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import { useBlobStorage } from "../../../../lib/data/blob-storage-ops"
import { AlertError } from "../../../../lib/alerts/alerts"
import { toSentenceCase } from "../../../../lib/text/text"
import { useLoadingOverlayEffect } from "../../../../lib/loading/loading-context"
import { useDefaultInvoiceCurrency } from "../../../../lib/data/i18n-ops"

const useStyles = makeStyles((theme: Theme) => ({
  summaryTable: {
    maxWidth: theme.spacing(65),
  },
  summaryContainer: {
    border: "solid 1px rgba(0, 0, 0, 0.85)",
    padding: theme.spacing(2),
    paddingRight: theme.spacing(1),
  },
  summaryTitle: {
    background: "rgb(0,0,0,0.06)",
    width: "100%",
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
  },
}))

function getActivitiesMergedById(invoice: InvoiceComposite) {
  const meta = ActivityBaseMeta.create()
  const byId = new Map<string, ActivityBase>()
  invoice.activities.forEach((a) => {
    const existing = byId.get(a.id)
    if (!existing) {
      byId.set(a.id, toBase(a, meta))
    } else {
      byId.set(a.id, { ...existing, costCents: existing.costCents + a.costCents })
    }
  })
  return Array.from(byId.values())
}

const InvoiceSummary: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity: invoice,
}) => {
  const classes = useStyles()
  const kooptian = useKooptian()
  const { alerter } = useAlerts()
  const [showEditLogoConfirmation, setShowEditLogoConfirmation] = useState(false)
  const { data: prefs } = useKooptianPrefs()
  const { data: currency } = useDefaultInvoiceCurrency()
  const { data: blobStorage, loading: loadingBlobStorage } = useBlobStorage()
  const [downloading, setDownloading] = useState(false)
  const [didPdfCheckOn, setDidPdfCheckOn] = useState<{ id: string; revision: number }>()
  const router = useRouter()
  const updatePrefs = useUpdateKooptianPrefs()
  useEffect(() => {
    if (!invoice || !kooptian || !alerter || !currency) {
      return
    }
    const invoiceKey = { id: invoice.id, revision: invoice.revision || new Date().getTime() }
    if (didPdfCheckOn?.id === invoiceKey.id && didPdfCheckOn?.revision === invoiceKey.revision) {
      return
    }
    console.log("generating invoice PDF as summary-vs-pdf discrepancy check for ", { invoiceKey })
    toInvoicePdf(kooptian, invoice, alerter, currency)
    setDidPdfCheckOn(invoiceKey)
  }, [invoice, kooptian, alerter, currency])
  useLoadingOverlayEffect("downloading PDF via invoice summary download button", { downloading })

  if (!prefs || !kooptian || !currency) {
    return <span />
  }

  const logo = blobStorage?.download_url
  const clientGets = (n: number) => {
    const sign = invoice && invoice.valuation.formula.direction === "disbursement" ? -1 : 1
    return `${centsToMoneyString(currency, sign * n)}`
  }
  const kooptianGets = (n: number) => {
    const sign = invoice && invoice.valuation.formula.direction === "disbursement" ? 1 : -1
    return `${centsToMoneyString(currency, sign * n)}`
  }
  const invoiceAmountCents = computeInvoiceAmountCents(invoice)

  return (
    <Gv>
      <Confirm
        open={showEditLogoConfirmation}
        onConfirm={() => {
          Routes.go(router, "/settings#logo", "on-click").then()
          if (!prefs) {
            return
          }
          const viewPrefs = prefs.views || be(createEmptyKooptianPrefs().views)
          updatePrefs({
            ...prefs,
            views: {
              ...viewPrefs,
              invoiceEditor: { ...viewPrefs.invoiceEditor, hasEverEditedLogo: true },
            },
          }).then()
        }}
        onCancel={() => setShowEditLogoConfirmation(false)}
        title={"Edit Logo"}
      >
        You will now be taken to the Settings page.
      </Confirm>
      {invoice && (
        <Gh>
          <div>
            <div className={classes.summaryContainer}>
              <Gv spacious>
                <span>
                  <Gh>
                    <CardDescription className={classes.summaryTitle} underBorder={false}>
                      <div style={{ marginTop: "8px" }}>Summary</div>
                    </CardDescription>
                  </Gh>
                </span>
                <Table size={"small"} cellSpacing={0} className={classes.summaryTable}>
                  <TableBody>
                    <TableRow>
                      <TableCell>Check-Ins</TableCell>
                      <TableCell>{clientGets(computeInvoicePayoutCents(invoice))}</TableCell>
                    </TableRow>
                    {computeNamedFees(invoice)
                      .filter(({ fee, cents }) => {
                        return (
                          !fee.advanced &&
                          !fee.omitFromIncomeExplanation &&
                          !fee.omitFromClientExplanation &&
                          !!cents
                        )
                      })
                      .map(({ fee, cents }) => {
                        return (
                          <TableRow key={fee.getId()}>
                            <TableCell>
                              {invoice.bookings.length > 1 ? pluralizeFee(fee) : fee.displayName}
                            </TableCell>
                            <TableCell>{kooptianGets(cents)}</TableCell>
                          </TableRow>
                        )
                      })}
                    {getActivitiesMergedById(invoice).map((a) => {
                      return (
                        <TableRow key={a.id}>
                          <TableCell style={{ maxWidth: "20em" }}>{a.name}</TableCell>
                          <TableCell>
                            {(a.costCents > 0 ? kooptianGets : clientGets)(a.costCents)}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                    <TableRow style={{}}>
                      <TableCell>Subtotal</TableCell>
                      <TableCell>{clientGets(invoiceAmountCents)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <Gh>
                  <ContainedTextButton
                    hidden={!invoiceAmountCents}
                    onClick={() => {
                      setDownloading(true)
                      downloadPdf(kooptian, invoice, alerter, currency, logo)
                        .catch((e) =>
                          alerter.tellKooptian(
                            e instanceof AlertError
                              ? toSentenceCase(e.message)
                              : "Oh no! An error occurred.\nPlease try again in a minute."
                          )
                        )
                        .finally(() => setDownloading(false))
                    }}
                    color={"secondary"}
                    disabled={loadingBlobStorage || downloading}
                  >
                    Download &nbsp; <PictureAsPdf />
                  </ContainedTextButton>
                  <ContainedTextButton
                    hidden={!invoiceAmountCents}
                    onClick={() => {
                      if (prefs.views?.invoiceEditor?.hasEverEditedLogo) {
                        Routes.go(router, "/settings#logo", "on-click").then()
                      } else {
                        setShowEditLogoConfirmation(true)
                      }
                    }}
                  >
                    Edit Logo
                  </ContainedTextButton>
                </Gh>
              </Gv>
            </div>
          </div>
        </Gh>
      )}
    </Gv>
  )
}

export default InvoiceSummary
