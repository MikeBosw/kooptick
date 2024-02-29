import React, { useCallback, useState } from "react"
import { RealtyLite } from "../../entity/realty"
import {
  ActivitiesFromCsv,
  ActivityCsvHeadersDraft,
  ActivityCsvHeadersProposal,
  MANDATORY_ACTIVITY_HEADERS,
  prepareActivityUpload,
  toHeadersDraft,
} from "../../lib/activity/bulk-activity-upload"
import Confirm from "../confirm/confirm"
import Gv from "../grid/gv"
import { ActivityCsvHeadersForm } from "./activity-csv-headers-form"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"

function isMissingSomething(draft: ActivityCsvHeadersDraft): boolean {
  return !!MANDATORY_ACTIVITY_HEADERS.find((h) => !draft[h])
}

export const ReviewCsvHeaders: React.FC<{
  invoices: readonly InvoiceStubActivities[] | undefined
  realties: readonly RealtyLite[] | undefined
  proposal: ActivityCsvHeadersProposal | undefined
  onConfirm: (activities: ActivitiesFromCsv | false) => void
}> = ({ invoices, realties, proposal, onConfirm }) => {
  const [draft, setDraft] = useState<ActivityCsvHeadersDraft | undefined>()
  const draftFromStateOrProp = proposal && (draft || toHeadersDraft(proposal))
  const onConfirmDraft = useCallback(() => {
    const draft = draftFromStateOrProp
    const realtyHeader1 = draft?.realtyHeader1
    const amountHeader = draft?.amountHeader
    const noteHeader = draft?.noteHeader
    const dateHeader = draft?.dateHeader
    if (
      draft === undefined ||
      !realtyHeader1 ||
      !amountHeader ||
      !noteHeader ||
      !dateHeader ||
      !invoices ||
      !realties ||
      problem
    ) {
      onConfirm(false)
      return
    }
    const headers = {
      ...draft,
      realtyHeader1,
      amountHeader,
      noteHeader,
      dateHeader,
      realtyHeader2: undefined,
    }
    const activities = prepareActivityUpload(headers, invoices, realties)
    setDraft(undefined)
    onConfirm(activities)
  }, [draftFromStateOrProp, invoices, realties, onConfirm])
  const onCancel = useCallback(() => {
    setDraft(undefined)
    onConfirm(false)
  }, [onConfirm])
  const problem = !!draftFromStateOrProp && isMissingSomething(draftFromStateOrProp)
  const hidden = !invoices || !realties || !proposal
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
      title={"Verify CSV columns"}
      footer={problem ? "Specify all columns to continue." : ""}
    >
      <Gv>
        {draftFromStateOrProp && (
          <ActivityCsvHeadersForm draft={draftFromStateOrProp} onChange={setDraft} />
        )}
      </Gv>
    </Confirm>
  )
}
