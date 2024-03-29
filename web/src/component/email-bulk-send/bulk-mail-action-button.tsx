import React, { useEffect, useRef, useState } from "react"
import { useInvoices } from "../../lib/data/invoice-ops"
import { usePageContext } from "../../lib/page/page-context"
import { useBlobStorage } from "../../lib/data/blob-storage-ops"
import { useKooptianMaybe } from "../../lib/auth/auth-context"
import { useDefaultInvoiceCurrency } from "../../lib/data/i18n-ops"
import { useCreateInvoiceEmails } from "../../lib/data/invoice-email-ops"
import { useAlerts } from "../../lib/alerts/alerts-context"
import InvoiceComposite from "../../entity/invoice-composite"
import { InvoicePdf, toInvoicePdf } from "../../lib/pdf/pdf"
import { chunkedLoop, forEachInArray } from "../../lib/async/async"
import { invoiceFromKtg } from "../../lib/data/transform/invoice-transform"
import { AUTH0_BYPASS } from "../../lib/auth/auth-dev"
import { ifPlural, pl } from "../../lib/text/text"
import Confirm from "../confirm/confirm"
import Gv from "../grid/gv"
import { LinearProgress, Theme, Typography } from "@mui/material"
import ContainedIconButton from "../contained-icon-button"
import { Send } from "@mui/icons-material"
import { InvoiceEmails, InvoiceEmailStatus } from "../../entity/invoice-email"
import { Alerter } from "../../lib/alerts/alerts"
import InvoiceStub from "../../entity/invoice-stub"
import makeStyles from "@mui/styles/makeStyles"
import { InitInvoicesHeavyQuery } from "../../generated/graphql"
import { useSpecificInvoicesHeavyLazy } from "../../lib/data/report-ops"

const useStyles = makeStyles((theme: Theme) => ({
  youAreResending: {
    color: theme.palette.warning.dark,
    padding: "0.5rem",
  },
}))

const handleEmailError = (e: unknown, alerter: Alerter): void => {
  console.error("error encountered when sending emails was:", e)
  alerter.alertAdmin("error sending emails", "error when attempting to send emails", e)
  alerter.tellKooptian("An error occurred when attempting to send these emails. Please try again.")
}

const getUnsent = (invoices: readonly InvoiceStub[]) =>
  invoices.filter((invoice) => {
    const mostRecentEmail = invoice.emails.first()
    if (!mostRecentEmail) {
      return true
    }
    const status = InvoiceEmails.getStatus(mostRecentEmail)
    if (status.name === "rejected") {
      return false
    }
    if (status.name === "succeeded") {
      if (invoice.revision && mostRecentEmail?.invoice_revision === invoice.revision) {
        return false
      }
    }
    if (status.name === "underway" || status.name === "glacial" || status.name === "slow") {
      return false
    }
    return true
  })
const getEmailStatuses = (
  invoices: readonly InvoiceStub[]
): readonly (InvoiceEmailStatus | { name: "unsendable" })[] =>
  invoices.map((invoice) => {
    const mostRecentEmail = invoice.emails.first()
    if (!mostRecentEmail) {
      return { name: "unsendable" }
    }
    return InvoiceEmails.getStatus(mostRecentEmail)
  })

function isUnsendable(s: InvoiceEmailStatus | { name: "unsendable" }) {
  return s.name === "underway" || s.name === "glacial" || s.name === "slow" || s.name === "rejected"
}

const BulkMailActionButtonImpl: React.FC<{
  commaDelimitedInvoiceIds: string
  markAsSending: (invoiceIds: readonly string[]) => void
}> = ({ commaDelimitedInvoiceIds, markAsSending }) => {
  const { data: invoiceStubs } = useInvoices("excludeDeleted", "includeArchived", {
    id: { _in: commaDelimitedInvoiceIds.split(",") },
  })
  const invoices = invoiceStubs?.invoices || []
  const unsent = getUnsent(invoices)
  const classes = useStyles()
  const { isPageUnloading } = usePageContext()
  const [mustShowConfirmation, setMustShowConfirmation] = useState(false)
  const kooptianCancelled = useRef(false)
  const { data: blobStorage } = useBlobStorage()
  const { data: currency } = useDefaultInvoiceCurrency()
  const createInvoiceEmails = useCreateInvoiceEmails()
  const { alerter } = useAlerts()
  const kooptian = useKooptianMaybe()
  const [actionStatus, setActionStatus] = useState<
    "idle" | "fetching" | "ready_to_process" | "processing"
  >("idle")
  const [fetchedInvoices, setFetchedInvoices] = useState<InitInvoicesHeavyQuery>()
  const [invokeFetch, invocationOfFetch] = useSpecificInvoicesHeavyLazy(unsent.map((i) => i.id))
  const statuses = getEmailStatuses(invoices)
  const numUnsendable = statuses.filter(isUnsendable).length
  const numAlreadySent = statuses.filter((s) => s.name === "succeeded").length
  const onConfirm = () => {
    if (!unsent || !blobStorage || !kooptian) {
      return
    }
    console.log("fetching invoices for bulk email send")
    setActionStatus("fetching")
    // here we invoke the fetch, whose result will arrive later...
    invokeFetch()
      .then()
      .catch((e) => {
        handleEmailError(e, alerter)
        setActionStatus("idle")
      })
  }
  useEffect(() => {
    // here we extract the result, if any, of our fetch invocation, and trigger the processing step...
    if (actionStatus !== "fetching" || invocationOfFetch.loading) {
      return
    }
    if (invocationOfFetch.error) {
      handleEmailError(invocationOfFetch.error, alerter)
      setActionStatus("idle")
      setFetchedInvoices(undefined)
      setMustShowConfirmation(false)
      return
    }
    setFetchedInvoices(invocationOfFetch.data)
    setActionStatus("ready_to_process")
  }, [
    actionStatus,
    invocationOfFetch,
    invocationOfFetch.data,
    invocationOfFetch.loading,
    invocationOfFetch.error,
  ])
  useEffect(() => {
    // here we process and send the invoices
    const required: Record<string, unknown> = {
      kooptian,
      fetchedInvoices,
      blobStorage,
      currency,
      invoiceStubs,
    }
    if (actionStatus !== "ready_to_process") {
      return
    }
    const loading = Object.values(required).some((v) => !v)
    // the redundant checks in this if statement appease the type checker
    if (loading || !invoiceStubs || !blobStorage || !kooptian || !currency || !fetchedInvoices) {
      console.log("not bulk sending yet because not all required data is ready", { required })
      return
    }
    setActionStatus("processing")
    const getIsCancelled = () => isPageUnloading || kooptianCancelled.current
    const go = async () => {
      console.log("bulk email async fxn is now running", {
        required,
        isPageUnloading,
      })
      const pdfs: { invoice: InvoiceComposite; pdfSpec: InvoicePdf }[] = []
      await forEachInArray(
        fetchedInvoices.invoice,
        chunkedLoop(
          `generating PDFs for ${invoiceStubs.invoices.length} invoices`,
          (item) => `generating PDF for invoice ${item.invoice_number}`,
          getIsCancelled
        ),
        async (item) => {
          const invoice = invoiceFromKtg(item, "validate")
          const logo = blobStorage.download_url
          const pdfSpec = toInvoicePdf(kooptian, invoice, alerter, currency, logo)
          pdfs.push({ invoice, pdfSpec })
        }
      )
      if (AUTH0_BYPASS) {
        console.log("finished generating PDFs to be sent:", { pdfs })
      }
      if (getIsCancelled()) {
        return 0
      }
      await createInvoiceEmails(pdfs)
      markAsSending(pdfs.map((p) => p.invoice.id))
      return pdfs.length
    }
    go()
      .then((count) => {
        if (count === undefined) {
          // wasn't ready to send; only possible if there's a UI bug where the button is prematurely enabled
          alerter.alertAdmin(
            "unable to send invoice emails; why was the bulk send button even enabled?",
            `error when attempting to send ${unsent.length} invoice emails`,
            { unsent: unsent.map((i) => i.id), commaDelimitedInvoiceIds }
          )
          return
        }
        if (count === 0) {
          alerter.tellKooptian("Email sending was cancelled.", "info")
          return
        }
        alerter.tellKooptian(
          `${count} ${pl("email", count)} ${ifPlural(count, "are", "is")} being sent.`,
          "info"
        )
      })
      .catch((e) => {
        handleEmailError(e, alerter)
      })
      .finally(() => {
        setActionStatus("idle")
        setMustShowConfirmation(false)
        kooptianCancelled.current = false
      })
  }, [kooptian, currency, actionStatus, blobStorage, fetchedInvoices, isPageUnloading])

  const numToSend = unsent.length
  const promptTitle = `You are about to ${
    numAlreadySent && numAlreadySent === numToSend ? "resend" : "send"
  } ${numToSend} ${pl("invoice", numToSend)}.`
  const isWorking = actionStatus !== "idle"
  return (
    <span>
      <Confirm
        open={mustShowConfirmation || isWorking}
        onConfirm={onConfirm}
        title={promptTitle}
        onCancel={() => {
          if (isWorking) {
            kooptianCancelled.current = true
          } else {
            setMustShowConfirmation(false)
          }
        }}
        canConfirm={!isWorking}
      >
        <Gv spread>
          {!!numAlreadySent &&
            (numAlreadySent === 1 ? (
              <Typography className={classes.youAreResending}>
                An older version of {numToSend === 1 ? "this" : "one"} invoice has already been
                sent.
              </Typography>
            ) : (
              <Typography className={classes.youAreResending}>
                Older versions of{" "}
                {numAlreadySent === numToSend ? (numToSend === 2 ? "both" : "all") : numAlreadySent}{" "}
                of these invoices have already been sent.
              </Typography>
            ))}
          <span>
            {isWorking ? (kooptianCancelled.current ? "Cancelling..." : "Sending...") : "Continue?"}
          </span>
          <span>
            <LinearProgress
              variant={"indeterminate"}
              style={{ visibility: !isWorking ? "hidden" : undefined }}
            />
          </span>
        </Gv>
      </Confirm>
      <ContainedIconButton
        disabled={isWorking || !unsent || !blobStorage || !numToSend || !!numUnsendable}
        wee
        color={"primary"}
        key={"email-selection"}
        onClick={() => setMustShowConfirmation(true)}
      >
        <Send />
      </ContainedIconButton>
    </span>
  )
}
export const BulkMailActionButton: React.FunctionComponent<{
  commaDelimitedInvoiceIds: string
  markAsSending: (invoiceIds: readonly string[]) => void
}> = ({ commaDelimitedInvoiceIds, markAsSending }) => {
  return (
    <BulkMailActionButtonImpl
      commaDelimitedInvoiceIds={commaDelimitedInvoiceIds}
      markAsSending={markAsSending}
    />
  )
}
