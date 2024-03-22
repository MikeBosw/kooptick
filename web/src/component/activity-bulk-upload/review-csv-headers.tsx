import React, { useCallback, useState } from "react"
import { RealtyLite } from "../../entity/realty"
import {
  ActivitiesFromCsv,
  ActivityCsvHeadersDraft,
  ActivityCsvHeadersProposal,
  MANDATORY_ACTIVITY_HEADERS,
  parseNonZeroMoney,
  prepareActivityUpload,
  toHeadersDraft,
} from "../../lib/activity/bulk-activity-upload"
import Confirm from "../confirm/confirm"
import Gv from "../grid/gv"
import { ActivityCsvHeadersForm } from "./activity-csv-headers-form"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"
import moment from "moment"
import { Currency } from "../../lib/money/currency"

function computeMissingColumns(
  draft: ActivityCsvHeadersDraft,
  currency: Currency
): ReadonlyMap<typeof MANDATORY_ACTIVITY_HEADERS[0], number> {
  return new Map(
    MANDATORY_ACTIVITY_HEADERS.map((kind) => {
      const header = draft[kind]
      if (!header) {
        return [kind, draft.rows.length]
      }
      return [
        kind,
        draft.rows.filter(
          (row) =>
            !row[header.index] ||
            (kind === "dateHeader" && !moment(row[header.index]).isValid()) ||
            (kind === "amountHeader" && !parseNonZeroMoney(row[header.index], currency))
        ).length,
      ]
    })
  )
}

export const ReviewCsvHeaders: React.FC<{
  invoices: readonly InvoiceStubActivities[] | undefined
  realties: readonly RealtyLite[] | undefined
  proposal: ActivityCsvHeadersProposal | undefined
  onConfirm: (activities: ActivitiesFromCsv | false) => void
  currency: Currency
}> = ({ invoices, realties, proposal, onConfirm, currency }) => {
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
    const activities = prepareActivityUpload(headers, invoices, realties, currency)
    setDraft(undefined)
    onConfirm(activities)
  }, [draftFromStateOrProp, invoices, realties, onConfirm])
  const onCancel = useCallback(() => {
    setDraft(undefined)
    onConfirm(false)
  }, [onConfirm])
  const missing = draftFromStateOrProp && computeMissingColumns(draftFromStateOrProp, currency)
  const problem =
    !!draftFromStateOrProp &&
    missing &&
    Array.from(missing.values()).some((v) => v >= draftFromStateOrProp.rows.length)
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
      title={"Choose CSV columns"}
      footer={problem ? "Specify all columns to continue." : ""}
      noMaxWidth
    >
      <Gv>
        {draftFromStateOrProp && missing && (
          <ActivityCsvHeadersForm
            draft={draftFromStateOrProp}
            onChange={setDraft}
            missing={missing}
          />
        )}
      </Gv>
    </Confirm>
  )
}
