import React, { useCallback, useState } from "react"
import { RealtyLite } from "../../entity/realty"
import { ActivitiesFromCsv } from "../../lib/activity/bulk-activity-upload"
import Confirm from "../confirm/confirm"
import Gv from "../grid/gv"
import { ActivityCsvRowsForm } from "./activity-csv-rows-form"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"

export const ReviewCsvPlan: React.FC<{
  invoices: readonly InvoiceStubActivities[] | undefined
  realties: readonly RealtyLite[] | undefined
  activities: ActivitiesFromCsv | undefined
  onConfirm: (activities: ActivitiesFromCsv | false) => void
}> = ({ invoices: invoicesArray, realties, activities, onConfirm }) => {
  const invoices = new Map<string, InvoiceStubActivities>()
  invoicesArray?.forEach((i) => {
    invoices.set(i.id, i)
  })
  const [draft, setDraft] = useState(activities)
  const draftFromStateOrProps = draft || activities
  const problem = draft && !draft.activityByInvoice.size
  const onConfirmDraft = useCallback(() => {
    const copy = draftFromStateOrProps && { ...draftFromStateOrProps }
    setDraft(undefined)
    onConfirm(copy || false)
  }, [onConfirm])
  const onCancel = useCallback(() => {
    setDraft(undefined)
    onConfirm(false)
  }, [onConfirm])
  const hidden = !invoices || !realties || !activities
  if (hidden) {
    // not sure whether it's more performant to do this, or to just rely on open={!hidden}
    return <span />
  }
  return (
    <Confirm
      open={!hidden}
      onConfirm={onConfirmDraft}
      onCancel={onCancel}
      canConfirm={!problem}
      title={"Review activities to be uploaded"}
      footer={problem ? "Information is missing." : ""}
    >
      <Gv>
        {draftFromStateOrProps && (
          <ActivityCsvRowsForm
            invoices={invoices}
            realties={new Map(realties.map((r) => [r.id, r]))}
            draft={draftFromStateOrProps}
            onChange={setDraft}
          />
        )}
      </Gv>
    </Confirm>
  )
}
