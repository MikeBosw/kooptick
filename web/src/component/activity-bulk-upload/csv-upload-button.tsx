import React, { useCallback, useEffect, useState } from "react"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { useRealtyLiteQuery } from "../../lib/data/realty-ops"
import { be } from "../../lib/nulls"
import {
  ActivitiesFromCsv,
  ActivityCsvHeadersProposal,
  parseActivityUpload,
} from "../../lib/activity/bulk-activity-upload"
import { ReviewCsvHeaders } from "./review-csv-headers"
import { ReviewCsvPlan } from "./review-csv-plan"
import ContainedTextButton from "../contained-text-button"
import {
  useEnsureActivitiesCreated,
  useInvoiceStubsActivities,
  useUpsertInvoiceActivities,
} from "../../lib/data/invoice-activity-ops"
import uuid4 from "../../lib/uuid4"
import ActivityBase from "../../entity/activity-base"
import { ReviewCsvProgress } from "./review-csv-progress"
import { useAuth } from "../../lib/auth/auth-context"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"
import { useDefaultInvoiceCurrency } from "../../lib/data/i18n-ops"
import { Currency } from "../../lib/money/currency"

function getActivityBaseKey(a: Omit<ActivityBase, "meta" | "kind">) {
  return JSON.stringify({ name: a.name, details: a.details, costCents: a.costCents })
}

const CsvUploadButtonImpl: React.FC<{
  invoices: ReadonlyArray<InvoiceStubActivities> | undefined
  currency: Currency
}> = ({ invoices: invoicesMaybe, currency }) => {
  const { alerter } = useAlerts()
  const erroneous = invoicesMaybe?.find((invoice) => invoice.client.revision === undefined)
  // exception to the invoices rule because we are using the invoices' versioned client identifiers to do the lookup
  const realtyBlob = useRealtyLiteQuery("AN_EXCEPTION_TO_THE_INVOICES_RULE", {})
  const [proposal, setProposal] = useState<ActivityCsvHeadersProposal>()
  const [activities, setActivities] = useState<ActivitiesFromCsv>()
  const [progress, setProgress] = useState<"creating" | "linking" | "done" | { error: string }>()
  const { kooptian } = useAuth()

  const ensureActivitiesCreated = useEnsureActivitiesCreated()
  const upsertInvoiceActivities = useUpsertInvoiceActivities("FROM_CSV")

  useEffect(() => {
    if (!erroneous) {
      return
    }
    alerter.alertAdmin(
      "client's revision is missing, CSV upload button will not work",
      `invoice=${erroneous.id} v${erroneous.revision}`
    )
  }, [erroneous])

  const createActivities = async (activitiesFromCsv: ActivitiesFromCsv) => {
    if (!kooptian) {
      throw new Error("not signed in")
    }
    setProgress("creating")
    const activitiesByInvoice = Array.from(activitiesFromCsv.activityByInvoice.entries()).map(
      ([invoice, activities]) =>
        activities
          .filter((a) => !a.duplicate && !activitiesFromCsv.excluded.has(a.row))
          .map((a) => ({
            id: uuid4(),
            costCents: a.amount,
            details: "",
            name: a.note,
            when: a.when,
            invoice,
            realtyId: a.realtyId,
          }))
    )
    const activities = Array.from(activitiesByInvoice.values()).reduce((a, b) => a.concat(b), [])
    const created = await ensureActivitiesCreated(activities, kooptian)
    const activityCreatedByKey = new Map(created.map((a) => [getActivityBaseKey(a), a]))
    if (!activities.every((a) => activityCreatedByKey.has(getActivityBaseKey(a)))) {
      throw new Error(
        `not all activities were created: created=${created.length} requested=${activities.length}`
      )
    }
    setProgress("linking")
    const invoiceActivities = Array.from(activitiesByInvoice.entries())
      .map(([, activities]) =>
        activities.map((activity) => ({
          activityId: be(
            activityCreatedByKey.get(getActivityBaseKey(activity)),
            "activity not found; we supposedly verified that all activities were created already"
          ).id,
          invoiceId: activity.invoice.id,
          happenedTs: activity.when,
          realtyId: activity.realtyId,
        }))
      )
      .reduce((a, b) => a.concat(b), [])
    const result = await upsertInvoiceActivities(invoiceActivities)
    if (result !== invoiceActivities.length) {
      throw new Error(
        `not all invoice-activities were created: created=${result} requested=${invoiceActivities.length}`
      )
    }
    setProgress("done")
  }
  const onConfirmCsvPlan = useCallback(
    (activities) => {
      setActivities(undefined)
      if (!activities) {
        alerter.tellKooptian("CSV upload cancelled.", "warning", 2500)
        return
      }
      createActivities(activities)
        .then(() => undefined)
        .catch((reason) => {
          alerter.alertAdmin("failed to bulk-upload activities from CSV", "", reason)
          setProgress({
            error: "Could not create activities. Please contact help@kooptick.com.",
          })
        })
    },
    [createActivities]
  )

  const onActivityCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const invoices = be(
        invoicesMaybe,
        "should have already verified that invoices were loaded; why is this button enabled?"
      )
      const realties = be(
        realtyBlob.data,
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
      const headersMaybe = await parseActivityUpload(realties, text, currency)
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
      <ReviewCsvHeaders
        onConfirm={(activities) => {
          setProposal(undefined)
          setActivities(activities || undefined)
          if (!activities) {
            alerter.tellKooptian("CSV upload cancelled.", "warning", 2500)
          }
        }}
        invoices={invoicesMaybe}
        realties={realtyBlob.data}
        proposal={proposal}
        currency={currency}
      />
      <ReviewCsvPlan
        onConfirm={onConfirmCsvPlan}
        invoices={invoicesMaybe}
        realties={realtyBlob.data}
        activities={activities}
      />
      <ReviewCsvProgress progress={progress} abort={() => setProgress(undefined)} />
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
          disabled={invoicesMaybe === undefined || realtyBlob.loading || !!realtyBlob.error}
          component={"span"}
        >
          Upload Activity CSV
        </ContainedTextButton>
      </label>
    </span>
  )
}

export const CsvUploadButton: React.FunctionComponent = () => {
  const { data } = useInvoiceStubsActivities()
  const { data: currency } = useDefaultInvoiceCurrency()
  if (!currency) {
    return <span />
  }
  return <CsvUploadButtonImpl invoices={data} currency={currency} />
}
