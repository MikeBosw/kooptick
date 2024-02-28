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
  useInvoiceEmailRequestCount,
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
import { ifPlural } from "../../../lib/text/text"
import { AUTH0_BYPASS } from "../../../lib/auth/auth-dev"
import {
  ActivitiesFromCsv,
  ActivityCsvHeaders,
  ActivityCsvHeadersDraft,
  ActivityCsvHeadersProposal,
  parseActivityUpload,
  prepareActivityUpload,
  toHeadersDraft,
} from "../../../lib/activity/bulk-activity-upload"
import { useRealtyLiteQuery } from "../../../lib/data/realty-ops"
import { be } from "../../../lib/nulls"
import { RealtyLite } from "../../../entity/realty"
import { ActivityCsvHeadersForm } from "../../activity-bulk-upload/activity-csv-header-form"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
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

const MailActionButton: React.FunctionComponent<{ invoice: InvoiceStub }> = ({
  invoice: invoiceStub,
}) => {
  const [updating, setUpdating] = useState(false)
  const [needToSendEmail, setNeedToSendEmail] = useState(false)
  const {
    fetch: getInvoice,
    result: { data: invoice, loading, error },
  } = useInvoiceLazy(invoiceStub.id)
  const [clearUpdatingSoon, setClearUpdatingSoon] = useState(false)
  const [showEmailPrompt, setShowEmailPrompt] = useState(false)
  const [didShowFailureMessage, setDidShowFailureMessage] = useState(false)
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
  const { data: invoiceEmailsRequested } = useInvoiceEmailRequestCount()
  const { alerter } = useAlerts()
  const updatePrefs = useUpdateKooptianPrefs()
  const router = useRouter()

  const email = invoiceStub.emails.first()
  const status = email && InvoiceEmails.getStatus(email)
  const createdThisOne = email?.invoice_revision === invoiceStub.revision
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
      alerter.alertAdmin("email_failed_to_send", `email ${email} failed to send: ${status.remark}`)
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

const CsvHeadersConfirmation: React.FC<{
  invoices: readonly InvoiceStub[] | undefined
  realties: readonly RealtyLite[] | undefined
  proposal: ActivityCsvHeadersProposal | undefined
  onConfirm: (activities: ActivitiesFromCsv | false) => void
}> = ({ invoices, realties, proposal, onConfirm }) => {
  const [draft, setDraft] = useState<ActivityCsvHeadersDraft>()
  const onConfirmOrCancel = useCallback(() => {
    const realtyHeader1 = draft?.realtyHeader1
    const amountHeader = draft?.amountHeader
    const noteHeader = draft?.noteHeader
    if (
      draft === undefined ||
      !realtyHeader1 ||
      !amountHeader ||
      !noteHeader ||
      !invoices ||
      !realties ||
      problem
    ) {
      onConfirm(false)
      return
    }
    const headers = { ...draft, realtyHeader1, amountHeader, noteHeader, realtyHeader2: undefined }
    const activities = prepareActivityUpload(headers, invoices, realties)
    onConfirm(activities)
  }, [draft, invoices, realties, onConfirm])
  const problem = !draft?.noteHeader || (!draft?.amountHeader && !draft?.realtyHeader1)
  if (!invoices || !realties || !proposal) {
    return <span />
  }
  return (
    <Confirm
      open={!!invoices && !!realties && !!proposal}
      onConfirm={onConfirmOrCancel}
      onCancel={onConfirmOrCancel}
      canConfirm={!problem}
      title={"Verify CSV columns"}
      footer={problem ? "Specify all columns to continue." : ""}
    >
      <Gv>
        {proposal && (
          <ActivityCsvHeadersForm draft={draft || toHeadersDraft(proposal)} onChange={setDraft} />
        )}
      </Gv>
    </Confirm>
  )
}

const CsvImportConfirmation: React.FC<{
  invoices: readonly InvoiceStub[] | undefined
  realties: readonly RealtyLite[] | undefined
  activities: ActivitiesFromCsv | undefined
  onConfirm: () => void
}> = ({ invoices, realties, activities, onConfirm }) => {
  if (!invoices || !realties || !activities) {
    return <span />
  }
  // TODO: apply the import to existing non-archived invoices
  return <span />
}

const CsvUploadButtonImpl: React.FC<{ invoices: ReadonlyArray<InvoiceStub> | undefined }> = ({
  invoices: invoicesMaybe,
}) => {
  const { alerter } = useAlerts()
  const erroneous = invoicesMaybe?.find((invoice) => invoice.client.revision === undefined)
  // this is an exception because we are using the invoices' versioned client identifiers to look up the realties.
  const { data, loading, error } = useRealtyLiteQuery("AN_EXCEPTION_TO_THE_INVOICES_RULE", {
    _or: erroneous
      ? []
      : invoicesMaybe?.map((invoice) => ({
        client_id: { _eq: invoice.client.id },
        client_revision: {
          _eq: be(
            invoice.client.revision,
            "should have already checked that client revision exists"
          ),
        },
      })),
  })
  const [proposal, setProposal] = useState<ActivityCsvHeadersProposal>()
  const [activities, setActivities] = useState<ActivitiesFromCsv>()
  useEffect(() => {
    if (!erroneous) {
      return
    }
    alerter.alertAdmin(
      "client's revision is missing, CSV upload button will not work",
      `invoice=${erroneous.id} v${erroneous.revision}`
    )
  }, [erroneous])

  const onActivityCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const invoices = be(
        invoicesMaybe,
        "should have already verified that invoices were loaded; why is this button enabled?"
      )
      const realties = be(
        data,
        "should have already verified that realties were loaded; why is this button enabled?"
      )
      if (invoices.length === 0) {
        alerter.tellKooptian(
          "Please first create a batch of invoices, or unarchive the invoices you'd like to modify.",
          "info"
        )
        return
      }
      const file = e.target.files && e.target.files[0]
      if (!file) {
        return
      }
      if (file.size > 512_000) {
        alerter.tellKooptian("The file is too large (> 512kb). Please upload a smaller CSV.")
        return
      }
      const text = await file.text()
      const headersMaybe = await parseActivityUpload(realties, text)
      if (headersMaybe.reason !== undefined) {
        if (headersMaybe.reason.trim()) {
          alerter.tellKooptian(headersMaybe.reason)
        } else {
          alerter.alertAdmin(
            "prepareActivityUpload failed, but with an empty failure message; Kooptian will be confused",
            "",
            { fileName: file.name, fileSize: file.size, fileSnippet: text.substring(0, 1024) }
          )
          alerter.tellKooptian("Could not process this CSV. Please contact help@kooptick.com.")
        }
        return
      }
      setProposal(headersMaybe)
    } finally {
      // in case the Kooptian wants to re-upload the same file, clear the value so that the change event can re-fire
      e.target.value = ""
    }
  }

  return (
    <span>
      <CsvHeadersConfirmation
        onConfirm={(activities) => {
          setProposal(undefined)
          setActivities(activities || undefined)
          if (!activities) {
            console.log("upload cancelled")
            alerter.tellKooptian("CSV upload cancelled.", "info", 2500)
          }
        }}
        invoices={invoicesMaybe}
        realties={data}
        proposal={proposal}
      />
      <CsvImportConfirmation
        onConfirm={() => setActivities(undefined)}
        invoices={invoicesMaybe}
        realties={data}
        activities={activities}
      />
      <span style={{ display: "none" }}>
        <input
          accept="text/*"
          style={{ display: "none" }}
          id="bulk-add-activities-button"
          type="file"
          onChange={onActivityCsvUpload}
        />
      </span>
      <label htmlFor={"bulk-add-activities-button"}>
        <ContainedTextButton
          disabled={invoicesMaybe === undefined || loading || !!error}
          component={"span"}
        >
          Upload Activity CSV
        </ContainedTextButton>
      </label>
    </span>
  )
}

const CsvUploadButton: React.FunctionComponent = () => {
  const { data } = useInvoices("excludeDeleted", "excludeArchived")
  return <CsvUploadButtonImpl invoices={data?.invoices} />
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
  const showBulkActivities = !!invoiceUnarchivedCount && !!AUTH0_BYPASS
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
          ]}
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
