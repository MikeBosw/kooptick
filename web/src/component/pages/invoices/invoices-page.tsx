import React, {
  memo,
  MouseEventHandler,
  ReactElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import Layout from "../../layout"
import EntityView from "../../entity-view/entity-view"
import {
  useArchiveInvoices,
  useDeleteInvoices,
  useInvoiceCount,
  useInvoiceLazy,
  useInvoices,
  useUpdateInvoiceFields,
} from "../../../lib/data/invoice-ops"
import { getInvoices } from "../../../lib/ktg/ktg-invoice"
import Gv from "../../grid/gv"
import {
  Archive,
  Check,
  DeleteForever,
  Error,
  HourglassEmpty,
  RestoreFromTrash,
  Send,
  Warning,
} from "@mui/icons-material"
import ContainedIconButton from "../../contained-icon-button"

import makeStyles from "@mui/styles/makeStyles"
import {
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Switch,
  Theme,
  Typography,
} from "@mui/material"
import InvoiceStub from "../../../entity/invoice-stub"
import ContainedTextButton from "../../contained-text-button"
import { useLoadingRouterWithLoadingKey } from "../../../lib/route/loading-router"
import Gh from "../../grid/gh"
import Confirm from "../../confirm/confirm"
import { InvoiceEmails } from "../../../entity/invoice-email"
import Arrays from "../../../lib/arrays"
import {
  useCreateInvoiceEmail,
  useCreateInvoiceEmails,
  useInvoiceEmailRequestCount,
  useUpdateInvoiceEmailFailureAlerted,
  useUpdateInvoiceEmailFailureNoticed,
} from "../../../lib/data/invoice-email-ops"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../../lib/data/kooptian-ops"
import { useAlerts } from "../../../lib/alerts/alerts-context"
import Announce from "../../announce/announce"
import InvoiceStubRenderMeta from "../../entity-render/invoice-stub-render"
import { useBlobStorage } from "../../../lib/data/blob-storage-ops"
import { useKubscription, useKubscriptionPlans } from "../../../lib/data/kubscription-ops"
import { useGoToCheckout } from "../../kubscription/go-to-checkout"
import { LoadingBar } from "../../loading/loading-bar"
import { useHorizontalSize, useIsNarrow, useIsWide } from "../../../lib/screen"
import { EntityField } from "../../../entity/entity"
import { Env } from "../../../lib/env/env"
import { useRouter } from "next/router"
import { ifPlural, pl } from "../../../lib/text/text"
import { CsvUploadButton } from "../../activity-bulk-upload/csv-upload-button"
import moment from "moment/moment"
import { IMPERSONATION_DEBUG_MODE } from "../../../lib/auth/auth-dev"
import { chunkedLoop, forEachInArray } from "../../../lib/async/async"
import { useSpecificInvoicesHeavyLazy } from "../../../lib/data/report-ops"
import { invoiceFromKtg } from "../../../lib/data/transform/invoice-transform"
import { Alerter } from "../../../lib/alerts/alerts"
import { InvoicePdf, toInvoicePdf } from "../../../lib/pdf/pdf"
import { useKooptianMaybe } from "../../../lib/auth/auth-context"
import { useDefaultInvoiceCurrency } from "../../../lib/data/i18n-ops"
import InvoiceComposite from "../../../entity/invoice-composite"
import { usePageContext } from "../../../lib/page/page-context"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
  youAreResending: {
    color: theme.palette.warning.dark,
    padding: "0.5rem",
  },
  slightlyWideButton: {
    width: theme.spacing(6),
  },
  danger: {
    backgroundColor: "black",
  },
  invoiceActionBox: {
    width: theme.spacing(45),
  },
  archiveButton: {
    background: theme.palette.primary.dark,
  },
  restoreButton: {
    background: theme.palette.secondary.light,
  },
}))

function handleError(e: unknown, alerter: Alerter) {
  console.error("error encountered when sending emails was:", e)
  alerter.alertAdmin("error sending emails", "error when attempting to send emails", e)
  alerter.tellKooptian("An error occurred when attempting to send these emails. Please try again.")
}

const BulkMailActionButton: React.FunctionComponent<{
  invoices: readonly InvoiceStub[] | undefined
}> = ({ invoices }) => {
  const classes = useStyles()
  const [shouldShowConfirmation, setShouldShowConfirmation] = useState(false)
  const kooptianCancelled = useRef(false)
  const { data: blobStorage } = useBlobStorage()
  const kooptian = useKooptianMaybe()
  const { data: currency } = useDefaultInvoiceCurrency()
  const createInvoiceEmails = useCreateInvoiceEmails()
  const { alerter } = useAlerts()
  const { isPageUnloading } = usePageContext()
  const unsent = invoices?.filter((invoice) => {
    const mostRecentEmail = invoice.emails.first()
    if (!mostRecentEmail) {
      return false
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
    return true
  })
  const alreadySent =
    unsent?.filter((i) => {
      const email = i.emails.first()
      return email && InvoiceEmails.getStatus(email).name === "succeeded"
    }) || []
  const [fetchInvoices, fetchedInvoices] = useSpecificInvoicesHeavyLazy(
    unsent?.map((i) => i.id) || []
  )
  const [isCalculating, setIsCalculating] = useState(false)
  const idsOfUnsent =
    unsent
      ?.map((i) => i.id)
      .sort()
      .join(",") || ""
  const onConfirm = useCallback(() => {
    if (!unsent || !blobStorage) {
      return
    }
    setIsCalculating(true)
    fetchInvoices()
      .then()
      .catch((e: unknown) => {
        handleError(e, alerter)
      })
      .finally(() => setIsCalculating(false))
  }, [idsOfUnsent])
  useEffect(() => {
    const { data, loading, error } = fetchedInvoices
    const go = async () => {
      if (!isCalculating || loading || !blobStorage || !kooptian || !currency) {
        return
      }
      if (error) {
        throw error
      }
      if (!data) {
        return
      }
      const pdfs: { invoice: InvoiceComposite; pdfSpec: InvoicePdf }[] = []
      await forEachInArray(
        data.invoice,
        chunkedLoop(
          `generating PDFs for ${data.invoice.length} invoices`,
          (item) => `generating PDF for invoice ${item.invoice_number}`,
          () => isPageUnloading || kooptianCancelled.current
        ),
        async (item) => {
          const invoice = invoiceFromKtg(item, "validate")
          const logo = blobStorage.download_url
          const pdfSpec = toInvoicePdf(kooptian, invoice, alerter, currency, logo)
          pdfs.push({ invoice, pdfSpec })
        }
      )
      await createInvoiceEmails(pdfs)
      return pdfs.length
    }
    go()
      .then((count) => {
        if (count === undefined) {
          // wasn't ready to send; only possible if there's a UI bug where the button is prematurely enabled
          return
        }
        alerter.tellKooptian(`${count} ${pl("email", count)} are being sent.`)
      })
      .catch((e) => {
        handleError(e, alerter)
      })
      .finally(() => {
        setIsCalculating(false)
        setShouldShowConfirmation(false)
        kooptianCancelled.current = false
      })
  }, [
    kooptian,
    currency,
    isCalculating,
    blobStorage,
    fetchedInvoices.data,
    fetchedInvoices.error,
    fetchedInvoices.loading,
    isPageUnloading,
  ])

  const numToSend = unsent?.length || 0
  const promptTitle = `You are about to ${
    alreadySent.length && alreadySent.length === numToSend ? "resend" : "send"
  } ${numToSend} ${pl("invoice", numToSend)}.`

  return (
    <span>
      <Confirm
        open={shouldShowConfirmation}
        onConfirm={onConfirm}
        title={promptTitle}
        onCancel={() => {
          if (isCalculating) {
            kooptianCancelled.current = true
          } else {
            setShouldShowConfirmation(false)
          }
        }}
        canConfirm={!isCalculating}
      >
        <Gv spread>
          {!!alreadySent &&
            (alreadySent.length === 1 ? (
              <Typography className={classes.youAreResending}>
                An older version of this invoice has already been sent.
              </Typography>
            ) : (
              <Typography className={classes.youAreResending}>
                Older versions of{" "}
                {alreadySent.length === unsent?.length ? "all" : alreadySent.length} of these
                invoices have already been sent.
              </Typography>
            ))}
          <span>
            {isCalculating
              ? kooptianCancelled.current
                ? "Cancelling..."
                : "Sending..."
              : "Continue?"}
          </span>
        </Gv>
      </Confirm>
      <ContainedIconButton
        disabled={isCalculating || !unsent || !blobStorage || !numToSend}
        wee
        color={"primary"}
        key={"email-selection"}
        onClick={() => setShouldShowConfirmation(true)}
      >
        <Send />
      </ContainedIconButton>
    </span>
  )
}

const MailActionButton: React.FunctionComponent<{ invoice: InvoiceStub }> = ({
  invoice: invoiceStub,
}) => {
  const [updating, setUpdating] = useState(false)
  const [needToSendEmail, setNeedToSendEmail] = useState(false)
  const {
    fetch: getInvoice,
    result: { data: invoice, loading, error },
  } = useInvoiceLazy(invoiceStub.id)
  const email = invoiceStub.emails.first()
  const status = email && InvoiceEmails.getStatus(email)
  const createdThisOne = email?.invoice_revision === invoiceStub.revision

  const [clearUpdatingSoon, setClearUpdatingSoon] = useState(false)
  const [showEmailPrompt, setShowEmailPrompt] = useState(false)
  const [didShowFailureMessage, setDidShowFailureMessage] = useState(!!email?.when_failure_noticed)
  const [emailPromptTitle, setEmailPromptTitle] = useState<string>("")
  const [emailPromptText, setEmailPromptText] = useState<ReadonlyArray<string | ReactElement>>([])
  const { data: kubscription } = useKubscription()
  const { data: plans } = useKubscriptionPlans()
  const { initiatingCheckout } = useGoToCheckout(
    plans && kubscription && plans[kubscription?.tier_preferred]
  )
  const { data: prefs } = useKooptianPrefs()
  const { data: blobStorage } = useBlobStorage()
  const createInvoiceEmail = useCreateInvoiceEmail()
  const updateInvoiceEmailFailureAlertedTs = useUpdateInvoiceEmailFailureAlerted()
  const updateInvoiceEmailFailureNoticedTs = useUpdateInvoiceEmailFailureNoticed()
  const { data: invoiceEmailsRequested } = useInvoiceEmailRequestCount()
  const { alerter } = useAlerts()
  const updatePrefs = useUpdateKooptianPrefs()
  const router = useRouter()
  const [didAlert, setDidAlert] = useState(false)

  useEffect(() => {
    if (!needToSendEmail) {
      return
    }
    if (loading || !prefs || !blobStorage) {
      return
    }
    setNeedToSendEmail(false)
    if (error || !invoice) {
      console.error("error sending email:", error)
      alerter.alertAdmin(
        "error sending email",
        `error when attempting to send email for invoice ${invoiceStub.id}`,
        error
      )
      alerter.tellKooptian(
        "An error occurred when attempting to send this email. Please try again."
      )
      return
    }
    createInvoiceEmail(invoice, blobStorage)
      .then(() => {
        setClearUpdatingSoon(true)
      })
      .catch((e) => {
        console.error("error sending email:", e)
        alerter.alertAdmin(
          "error sending email",
          `error when attempting to send email for invoice ${invoiceStub.id}`,
          e
        )
        alerter.tellKooptian(
          "An error occurred when attempting to send this email. Please try again."
        )
        setUpdating(false)
      })
  }, [needToSendEmail, invoice, loading, error, prefs])
  useEffect(() => {
    if (!clearUpdatingSoon) {
      return
    }
    setClearUpdatingSoon(false)
    const timeout = setTimeout(() => setUpdating(false), 5000)
    return () => clearTimeout(timeout)
  }, [clearUpdatingSoon])
  useEffect(() => {
    if (!createdThisOne) {
      return
    }
    setUpdating(false)
  }, [createdThisOne])
  useEffect(() => {
    if (!email || !status) {
      return
    }
    if (email.when_failure_alerted) {
      return
    }
    if (status.name !== "failed") {
      return
    }
    if (didAlert) {
      return
    }
    alerter.alertAdmin(
      "email_failed_to_send",
      `email ${email.id} to ${invoiceStub.client.email} failed to send: ${status.remark}`
    )
    setDidAlert(true)
    updateInvoiceEmailFailureAlertedTs({
      emailId: email.id,
      whenFailureAlerted: moment(),
    })
      .then()
      .catch((e) => console.error("failed to mark email failure as alerted:", e))
  }, [!!email?.when_failure_alerted, status, didAlert])

  let caption: string
  let showConfirm = false
  let appropriatePromptTitle: string | undefined
  let appropriatePromptContent: ReadonlyArray<string | ReactElement> | undefined
  let hideConfirmImmediatelyOnClick = false
  const isFailurePrompt = status?.name === "failed"
  let icon: JSX.Element
  if (!email || !status || didShowFailureMessage) {
    caption = "Email"
    icon = <Send />
    if (invoiceEmailsRequested === 0) {
      showConfirm = true
      appropriatePromptTitle = "You are about to send an invoice as an email."
      appropriatePromptContent = [
        `The invoice will be sent to ${invoiceStub.client.email}.`,
        "If that email is incorrect, please update it in Hostfully, then refresh Kooptick.",
      ]
    }
  } else if (status.name === "succeeded") {
    if (invoiceStub.revision && email?.invoice_revision === invoiceStub.revision) {
      caption = "Sent"
      icon = <Check />
      appropriatePromptTitle = "Resend this invoice?"
      appropriatePromptContent = [
        `This invoice was already sent to ${invoiceStub.client.email}`,
        `The email went out at ${status.when.toDate().toLocaleTimeString()} on ${status.when
          .toDate()
          .toLocaleDateString()}.`,
      ]
      showConfirm = true
      hideConfirmImmediatelyOnClick = true
    } else {
      caption = "Resend"
      icon = <Send />
      appropriatePromptTitle = "Resend this invoice?"
      appropriatePromptContent = [
        `An older version of this invoice was sent to ${invoiceStub.client.email}`,
        `The email went out at ${status.when.toDate().toLocaleTimeString()} on ${status.when
          .toDate()
          .toLocaleDateString()}.`,
      ]
      showConfirm = true
    }
  } else if (status.name === "underway" || status.name === "slow") {
    caption = "Sending"
    icon = <HourglassEmpty />
    appropriatePromptTitle = "Sending invoice."
    if (status.name === "slow") {
      appropriatePromptContent = [
        `This invoice is being sent to ${invoiceStub.client.email}.`,
        "It is taking a little longer than usual.",
      ]
    } else {
      appropriatePromptContent = [`This invoice is being sent to ${invoiceStub.client.email}.`]
    }
  } else if (status.name === "glacial") {
    caption = "Error"
    icon = <Warning />
    appropriatePromptTitle = "Progress is suspiciously slow."
    appropriatePromptContent = [
      "This invoice is taking longer to send than it should.",
      "Invoice emails may be temporarily unavailable.",
      "If this keeps happening, please contact help@kooptick.com.",
    ]
  } else {
    caption = "Unsent"
    icon = <Error />
    if (status.name === "rejected") {
      appropriatePromptTitle = `Cannot send to ${invoiceStub.client.email}.`
      appropriatePromptContent = [status.remark]
    } else if (status.name === "failed") {
      appropriatePromptTitle = "Email failed to send."
      appropriatePromptContent = [
        `This invoice could not be sent to ${invoiceStub.client.email}.`,
        "Kooptick has been notified of this issue.",
        "If this keeps happening, please email help@kooptick.com.",
      ]
    }
  }
  if (kubscription && !kubscription.tier_active) {
    showConfirm = true
    appropriatePromptTitle = `Kooptick ${
      kubscription.tier_last_activated ? "subscription" : "trial or subscription"
    }`
    appropriatePromptContent = [
      "Email is unavailable without an active subscription.",
      "Would you like to " +
        (kubscription.tier_last_activated
          ? "reactivate your subscription?"
          : "start your 14-day free trial?"),
      <LoadingBar key={"loading"} loadingNextView={initiatingCheckout} />,
    ]
  }
  const onClick: MouseEventHandler = (e) => {
    if (appropriatePromptTitle && appropriatePromptContent) {
      e.stopPropagation() // do not navigate to the single-invoice view
      setEmailPromptTitle(appropriatePromptTitle)
      setEmailPromptText(appropriatePromptContent)
      setShowEmailPrompt(true)
      if (isFailurePrompt) {
        setDidShowFailureMessage(true)
        if (email) {
          updateInvoiceEmailFailureNoticedTs({
            emailId: email.id,
            whenFailureNoticed: moment(),
          })
            .then()
            .catch((e) => console.error("failed to mark email failure as noticed:", e))
        }
      }
    } else {
      onConfirmEmail(e)
    }
  }
  const onConfirmEmail: MouseEventHandler = (e) => {
    e.stopPropagation() // omitting this would lead to a page reload because we're inside the table
    if (!prefs) {
      return
    }
    if (!kubscription?.tier_active) {
      updatePrefs({ ...prefs, subscription: { takeTheTour: false } }).then(() => {
        router.push("/dashboard#new-subscription").then()
      })
      return
    }
    getInvoice()
    setUpdating(true)
    setNeedToSendEmail(true)
  }
  const onCancelEmail: MouseEventHandler = (e) => {
    e.stopPropagation() // omitting this leads to a page reload because we're inside the table
    setShowEmailPrompt(false)
  }
  return (
    <span>
      {showConfirm ? (
        <Confirm
          open={showEmailPrompt}
          onConfirm={(e) => {
            onConfirmEmail(e)
            if (hideConfirmImmediatelyOnClick) {
              setShowEmailPrompt(false)
            }
          }}
          onCancel={onCancelEmail}
          title={emailPromptTitle}
        >
          <Gv spacious>
            {emailPromptText.map((s, i) => (
              <div key={i}>{s}</div>
            ))}
          </Gv>
        </Confirm>
      ) : (
        <Announce open={showEmailPrompt} onClose={onCancelEmail} title={emailPromptTitle}>
          <Gv>
            {emailPromptText.map((s, i) => (
              <div key={i}>{s}</div>
            ))}
          </Gv>
        </Announce>
      )}
      <ContainedIconButton
        disabled={updating || !prefs}
        wee
        className={""}
        color={"primary"}
        caption={caption}
        onClick={onClick}
      >
        {icon}
      </ContainedIconButton>
    </span>
  )
}

const InvoiceActionsRaw: React.FunctionComponent<{ entity: InvoiceStub }> = ({
  entity: invoice,
}) => {
  const classes = useStyles()
  const updateInvoice = useUpdateInvoiceFields()
  const [shouldToggleArchival, setShouldToggleArchival] = useState(false)
  const [reportable, setReportable] = useState<"reportable" | "unreportable" | null>(null)
  const [shouldDestroy, setShouldDestroy] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [showDestroyConfirmation, setShowDestroyConfirmation] = useState(false)
  const [showArchiveConfirmation, setShowArchiveConfirmation] = useState(false)
  const visible = !invoice.archived
  const archiveToggleCaption = visible ? "Archive" : "Restore"
  useEffect(() => {
    if (!shouldToggleArchival && !shouldDestroy) {
      return
    }
    setUpdating(true)
    setShouldToggleArchival(false)
    setShouldDestroy(false)
    let unmounted = false
    const archived = shouldToggleArchival ? !invoice.archived : invoice.archived
    updateInvoice(invoice, {
      ...invoice,
      archived,
      deleted: shouldDestroy,
      reportable: reportable !== "unreportable",
    }).finally(() => {
      if (unmounted) {
        return
      }
      setUpdating(false)
    })
    return () => {
      unmounted = true
    }
  }, [shouldToggleArchival, shouldDestroy, updating])
  const archiveToggleAction: MouseEventHandler = (e) => {
    e.stopPropagation() // do not navigate to the single-invoice view
    if (!invoice.archived) {
      setReportable(null)
      setShowArchiveConfirmation(true)
    } else {
      setShouldToggleArchival(true)
    }
  }
  const ArchiveToggleIcon = visible ? Archive : RestoreFromTrash
  const archiveToggleColor = visible ? "primary" : "secondary"
  const archiveToggleClassName = visible ? classes.archiveButton : classes.restoreButton
  const destroy: MouseEventHandler = (e) => {
    e.stopPropagation() // do not navigate to the single-invoice view
    setShowDestroyConfirmation(true)
  }
  return (
    <Gh right>
      <Confirm
        open={showDestroyConfirmation}
        onConfirm={(e) => {
          e.stopPropagation() // do not navigate to the single-invoice view
          setShowDestroyConfirmation(false)
          setShouldDestroy(true)
        }}
        onCancel={(e) => {
          e.stopPropagation() // do not navigate to the single-invoice view
          setShowDestroyConfirmation(false)
        }}
        title={"Delete invoice forever?"}
        warning
      >
        <span>Do you want to delete the invoice permanently?</span>
        <span />
      </Confirm>
      <Confirm
        open={showArchiveConfirmation}
        canConfirm={!!reportable}
        onConfirm={(e) => {
          e.stopPropagation() // do not navigate to the single-invoice view
          setShowArchiveConfirmation(false)
          setShouldToggleArchival(true)
        }}
        onCancel={(e) => {
          e.stopPropagation() // do not navigate to the single-invoice view
          setShowArchiveConfirmation(false)
        }}
        title={"You are about to archive this invoice."}
      >
        <Typography variant={"body1"}>
          Do you want this invoice to be counted in future reports?
        </Typography>
        <FormControl>
          <RadioGroup>
            <FormControlLabel
              value={"reportable"}
              onClick={(e) => {
                e.stopPropagation() // do not navigate to the single-invoice view
                setReportable("reportable")
              }}
              checked={reportable === "reportable"}
              control={<Radio />}
              label={"Yes, I'm just hiding it from view. It's still valid."}
            />
            <FormControlLabel
              value={"unreportable"}
              onClick={(e) => {
                e.stopPropagation() // do not navigate to the single-invoice view
                setReportable("unreportable")
              }}
              checked={reportable === "unreportable"}
              control={<Radio />}
              label={"No, I'm discarding this invoice for now. It's not reportable."}
            />
          </RadioGroup>
        </FormControl>
        <span />
      </Confirm>
      <div className={classes.slightlyWideButton}>
        <MailActionButton invoice={invoice} />
      </div>
      <div className={classes.slightlyWideButton}>
        <ContainedIconButton
          disabled={updating}
          wee
          className={archiveToggleClassName}
          color={archiveToggleColor}
          caption={archiveToggleCaption}
          onClick={archiveToggleAction}
        >
          <ArchiveToggleIcon />
        </ContainedIconButton>
      </div>
      <div className={classes.slightlyWideButton}>
        <ContainedIconButton
          disabled={updating}
          wee
          className={classes.danger}
          caption={"Destroy"}
          onClick={destroy}
        >
          <DeleteForever />
        </ContainedIconButton>
      </div>
    </Gh>
  )
}

const InvoiceActions = memo(
  InvoiceActionsRaw,
  (prev, next) =>
    `${prev.entity.id}-${prev.entity.revision}` === `${next.entity.id}-${next.entity.revision}`
)

const InvoiceActionBox: React.FunctionComponent = ({ children }) => {
  const classes = useStyles()
  return (
    <Card className={classes.invoiceActionBox} variant={"outlined"}>
      <CardContent>
        <Gv>{children}</Gv>
      </CardContent>
    </Card>
  )
}

const INVOICES_TABLE_META = InvoiceStubRenderMeta.builder()
  .withHeader("intendedStartOfBookings", () => ({
    value: "Period",
    display: { align: "left" },
  }))
  .withRender("intendedStartOfBookings", (value, entity) => {
    if (!value) {
      return ""
    }
    if (!entity.intendedEndOfBookings) {
      return value.toDate().toLocaleDateString()
    }
    return `${value.toDate().toLocaleDateString()} - ${entity.intendedEndOfBookings
      .toDate()
      .toLocaleDateString()}`
  })
  .build()

const InvoicesPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const { goToRoute } = useLoadingRouterWithLoadingKey("from-invoices-page-to-reports-page")
  const archiveInvoices = useArchiveInvoices()
  const deleteInvoices = useDeleteInvoices()
  const { alerter } = useAlerts()
  const [showArchived, setShowArchived] = useState(false)
  const viewRefForScrolling = useRef<HTMLSpanElement>(null)
  const { data: invoiceCount, loading: loadingInvoiceCount } = useInvoiceCount({
    where: { reportable: { _eq: true }, deleted: { _eq: false } },
  })
  const { data: invoiceUnarchivedCount, loading: loadingInvoiceUnarchivedCount } = useInvoiceCount({
    where: { reportable: { _eq: true }, deleted: { _eq: false }, archived: { _eq: false } },
  })
  const [scrolled, setScrolled] = useState(false)
  const [selection, setSelection] = useState<ReadonlyArray<InvoiceStub>>([])
  const [updating, setUpdating] = useState(false)
  const [shouldMutateSelection, setShouldMutateSelection] = useState<"archive" | "delete" | false>()
  const [reportable, setReportable] = useState<"reportable" | "unreportable" | null>(null)
  const [shouldShowConfirmation, setShouldShowConfirmation] = useState<
    "archive" | "delete" | false
  >()
  const { widthInPx } = useHorizontalSize()
  const isWide = useIsWide()
  const isNarrow = useIsNarrow()

  useEffect(() => {
    if (!Env.browser) {
      return
    }
    const currentElement = viewRefForScrolling.current
    if (scrolled || !currentElement || window.location.hash !== "#view") {
      return
    }
    let dismounted = false
    setTimeout(() => {
      if (dismounted) {
        return
      }
      setScrolled(true)
      try {
        const scrollable = currentElement as { scrollIntoView: () => void }
        scrollable.scrollIntoView()
      } catch (e) {
        // this is a visual aid that is not strictly necessary
        console.log("could not scroll to element:", e)
      }
    }, 250)
    return () => {
      dismounted = true
    }
  }, [viewRefForScrolling, scrolled])
  useEffect(() => {
    if (!shouldMutateSelection) {
      return
    }
    const mutate =
      shouldMutateSelection === "archive"
        ? (invoices: readonly InvoiceStub[]) =>
          archiveInvoices(invoices, reportable || "reportable")
        : deleteInvoices
    setShouldMutateSelection(false)
    let dismounted = false
    mutate(selection)
      .catch((e) => {
        console.error("failed to archive invoices:", { e })
        alerter.tellKooptian(`Unable to ${shouldMutateSelection} invoices.\nPlease try again.`)
      })
      .finally(() => {
        if (dismounted) {
          return
        }
        setUpdating(false)
        setSelection([])
      })
    return () => {
      dismounted = true
    }
  }, [shouldMutateSelection, setShouldMutateSelection])

  const archiveSelection = () => {
    setUpdating(true)
    setShouldMutateSelection("archive")
  }
  const deleteSelection = () => {
    setUpdating(true)
    setShouldMutateSelection("delete")
  }
  const toggleShowArchived = useCallback(() => {
    setShowArchived(!showArchived)
  }, [showArchived])
  const crampedFields: ReadonlyArray<EntityField<InvoiceStub>> = ["name", "client"]
  const mediumFields: ReadonlyArray<EntityField<InvoiceStub>> = ["intendedStartOfBookings"]
  const wideFields: ReadonlyArray<EntityField<InvoiceStub>> = ["date"]
  const noFields: ReadonlyArray<EntityField<InvoiceStub>> = []
  const fields = crampedFields.concat(
    isNarrow ? noFields : mediumFields.concat(isWide ? wideFields : noFields)
  )
  const showReports = !!invoiceCount
  const showBulkActivities = !!invoiceUnarchivedCount
  const InvoiceFilter = useCallback(
    () => (
      <FormControlLabel
        labelPlacement={"start"}
        control={<Switch checked={showArchived} onChange={toggleShowArchived} />}
        label="Show Archived"
      />
    ),
    [showArchived, toggleShowArchived]
  ) // has beta features, ya, but we should at some confirm it is not a new Kooptian, need to check
  // for that w/o causing flicker
  return (
    <Layout restricted={true}>
      <Gv noStretch>
        {!loadingInvoiceCount && !loadingInvoiceUnarchivedCount && (
          <Card
            style={{
              marginLeft: "2em",
              marginRight: "2em",
              maxWidth: widthInPx > 1200 ? "" : "32.5em",
            }}
            elevation={3}
          >
            <CardContent>
              <span>
                <Gv spacious>
                  {!showReports && (
                    <Gh left>
                      <Typography variant={"h6"}>&nbsp;&nbsp;Add Invoices</Typography>
                    </Gh>
                  )}
                  <Gh>
                    <Gh>
                      <InvoiceActionBox>
                        <Gv>
                          <Gh>
                            <Typography>Create one or more new invoices.</Typography>
                          </Gh>
                        </Gv>
                        <span />
                        <Gh>
                          <ContainedTextButton
                            color={"primary"}
                            onClick={() => goToRoute("/invoices/create-batch", "on-click")}
                          >
                            New Invoices
                          </ContainedTextButton>
                        </Gh>
                      </InvoiceActionBox>
                    </Gh>
                    {showReports && (
                      <Gh>
                        <InvoiceActionBox>
                          <Gh>
                            <Typography>Create a report based on existing invoices.</Typography>
                          </Gh>
                          <span />
                          <Gh>
                            <ContainedTextButton
                              onClick={() => goToRoute("/reports/create", "on-click")}
                            >
                              New Report
                            </ContainedTextButton>
                          </Gh>
                        </InvoiceActionBox>
                      </Gh>
                    )}
                    {showBulkActivities && (
                      <Gh>
                        <InvoiceActionBox>
                          <Gh>
                            <Typography>Bulk-add activities to invoices.</Typography>
                          </Gh>
                          <span />
                          <Gh>
                            <CsvUploadButton />
                          </Gh>
                        </InvoiceActionBox>
                      </Gh>
                    )}
                  </Gh>
                </Gv>
              </span>
            </CardContent>
          </Card>
        )}
        <div />
        <span ref={viewRefForScrolling} />
        <EntityView
          style={{ marginLeft: "2em", marginRight: "2em" }}
          selectionState={[
            selection,
            (items) => {
              console.log("selection:", { items })
              setSelection(items)
            },
          ]}
          selectionActions={[
            <ContainedIconButton
              disabled={updating}
              wee
              className={classes.archiveButton}
              color={"primary"}
              onClick={() => setShouldShowConfirmation("archive")}
              key={"archive-selection"}
            >
              <Archive />
            </ContainedIconButton>,
            <ContainedIconButton
              disabled={updating}
              wee
              className={classes.danger}
              onClick={() => setShouldShowConfirmation("delete")}
              key={"delete-selection"}
            >
              <DeleteForever />
            </ContainedIconButton>,
          ].concat(
            IMPERSONATION_DEBUG_MODE
              ? [<BulkMailActionButton key={"bulkMail"} invoices={selection} />]
              : []
          )}
          useStream={() =>
            useInvoices("excludeDeleted", showArchived ? "includeArchived" : "excludeArchived")
          }
          getEntities={getInvoices}
          fields={fields}
          meta={INVOICES_TABLE_META}
          title={"Existing Invoices"}
          onRowClick={useCallback((invoice) => {
            console.log({ invoice })
            if (typeof window !== "undefined") {
              const globals = window as { invoice?: unknown }
              globals.invoice = invoice
            }
          }, [])}
          tableProps={{
            // memoization apparently does not prevent the action component from re-rendering
            actionsComponent: InvoiceActions,
            filter: (i) => showArchived || !i.archived,
            filterComponent: InvoiceFilter,
          }}
        />
        <Confirm
          open={shouldShowConfirmation === "delete"}
          onConfirm={(e) => {
            e.stopPropagation() // do not navigate to the single-invoice view
            setShouldShowConfirmation(false)
            deleteSelection()
          }}
          onCancel={(e) => {
            e.stopPropagation() // do not navigate to the single-invoice view
            setShouldShowConfirmation(false)
          }}
          title={"Delete invoice(s) forever?"}
          warning
        >
          <span>Do you want to delete the invoice(s) permanently?</span>
          <span />
        </Confirm>
        <Confirm
          open={shouldShowConfirmation === "archive"}
          canConfirm={!!reportable}
          onConfirm={(e) => {
            e.stopPropagation() // do not navigate to the single-invoice view
            setShouldShowConfirmation(false)
            archiveSelection()
          }}
          onCancel={(e) => {
            e.stopPropagation() // do not navigate to the single-invoice view
            setShouldShowConfirmation(false)
          }}
          title={`You are about to archive ${selection.length} invoice${ifPlural(
            selection.length,
            "s",
            ""
          )}.`}
        >
          <Typography variant={"body1"}>
            Do you want {ifPlural(selection.length, "these", "this")}{" "}
            {`invoice${ifPlural(selection.length, "s", "")}`} to be counted in future reports?
          </Typography>
          <FormControl>
            <RadioGroup>
              <FormControlLabel
                value={"reportable"}
                onClick={(e) => {
                  e.stopPropagation() // do not navigate to the single-invoice view
                  setReportable("reportable")
                }}
                checked={reportable === "reportable"}
                control={<Radio />}
                label={`Yes, I'm just hiding ${ifPlural(
                  selection.length,
                  "them",
                  "it"
                )} from view. ${ifPlural(selection.length, "They're", "It's")} still valid.`}
              />
              <FormControlLabel
                value={"unreportable"}
                onClick={(e) => {
                  e.stopPropagation() // do not navigate to the single-invoice view
                  setReportable("unreportable")
                }}
                checked={reportable === "unreportable"}
                control={<Radio />}
                label={`No, I'm discarding ${ifPlural(
                  selection.length,
                  "these",
                  "this"
                )} invoice${ifPlural(selection.length, "s", "")} for now. ${ifPlural(
                  selection.length,
                  "They're",
                  "It's"
                )} not reportable.`}
              />
            </RadioGroup>
          </FormControl>
          <span />
        </Confirm>
      </Gv>
    </Layout>
  )
}
export default InvoicesPage
