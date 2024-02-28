import React, { useEffect, useState } from "react"
import { useInvoices } from "../../lib/data/invoice-ops"
import InvoiceStub from "../../entity/invoice-stub"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { useRealtyLiteQuery } from "../../lib/data/realty-ops"
import { be } from "../../lib/nulls"
import {
  ActivitiesFromCsv,
  ActivityCsvHeadersProposal,
  parseActivityUpload,
} from "../../lib/activity/bulk-activity-upload"
import { CsvHeadersConfirmation } from "./csv-headers-confirmation"
import { CsvImportConfirmation } from "./csv-import-confirmation"
import ContainedTextButton from "../contained-text-button"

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
            alerter.tellKooptian("CSV upload cancelled.", "warning", 2500)
          }
        }}
        invoices={invoicesMaybe}
        realties={data}
        proposal={proposal}
      />
      <CsvImportConfirmation
        onConfirm={(activities) => {
          if (!activities) {
            alerter.tellKooptian("CSV upload cancelled.", "warning", 2500)
          }
          // TODO: create the activities
          setActivities(undefined)
        }}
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

export const CsvUploadButton: React.FunctionComponent = () => {
  const { data } = useInvoices("excludeDeleted", "excludeArchived")
  return <CsvUploadButtonImpl invoices={data?.invoices} />
}
