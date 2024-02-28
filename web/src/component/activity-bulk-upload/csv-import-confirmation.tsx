import React, { useCallback, useState } from "react"
import InvoiceStub from "../../entity/invoice-stub"
import { RealtyLite } from "../../entity/realty"
import { ActivitiesFromCsv } from "../../lib/activity/bulk-activity-upload"
import Confirm from "../confirm/confirm"
import Gv from "../grid/gv"
import { ActivityCsvRowsForm } from "./activity-csv-rows-form"

export const CsvImportConfirmation: React.FC<{
  invoices: readonly InvoiceStub[] | undefined
  realties: readonly RealtyLite[] | undefined
  activities: ActivitiesFromCsv | undefined
  onConfirm: (activities: ActivitiesFromCsv | false) => void
}> = ({ invoices, realties, activities, onConfirm }) => {
  const [draft, setDraft] = useState(activities)
  const problem = draft && !draft.activityByInvoice.size
  const onConfirmDraft = useCallback(() => {
    const copy = draft && { ...draft }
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
        {activities && <ActivityCsvRowsForm draft={draft || activities} onChange={setDraft} />}
      </Gv>
    </Confirm>
  )
}
