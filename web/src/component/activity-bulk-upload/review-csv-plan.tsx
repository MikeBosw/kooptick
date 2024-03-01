import React, { useCallback, useMemo, useRef, useState } from "react"
import { RealtyLite } from "../../entity/realty"
import { ActivitiesFromCsv, ActivityFromCsv } from "../../lib/activity/bulk-activity-upload"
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
  console.log("rendering ReviewCsvPlan")
  const dialogContentRef = useRef<HTMLElement>(null)
  const invoices = new Map<string, InvoiceStubActivities>()
  invoicesArray?.forEach((i) => {
    invoices.set(i.id, i)
  })
  const [draftState, setDraft] = useState(activities)
  const draft = draftState || activities
  const excluded = useRef(new Set<ActivityFromCsv["row"]>())
  const onConfirmDraft = useCallback(() => {
    const copy = draft && { ...draft, excluded: excluded.current }
    setDraft(undefined)
    onConfirm(copy || false)
  }, [onConfirm, draft])
  const onStatusChange = useCallback(
    (status, which) => {
      if (status === "included") {
        excluded.current.delete(which.row)
      } else {
        excluded.current.add(which.row)
      }
      // whenever the Kooptian checked a box in the activities table, the table's scroll position would jigger. heinous.
      // bewilderingly, the act of simply *reading* the following value manages to fix that problem, at least in dev:
      if (Number.isNaN(dialogContentRef.current?.scrollTop || 0)) {
        // ...and if this fix doesn't work in prod, we can add an effect that incessantly checks the scroll position and
        // restores it when needed.
        console.log("this never happens")
      }
    },
    [excluded, dialogContentRef]
  )
  const problem = draft && !draft.activityByInvoice.size
  const onCancel = useCallback(() => {
    setDraft(undefined)
    onConfirm(false)
  }, [onConfirm])
  const realtyById = useMemo(() => realties && new Map(realties.map((r) => [r.id, r])), [realties])
  const hidden = !invoices || !realties || !activities || !draft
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
      dialogContentRef={dialogContentRef}
    >
      <div id={"reviewCsvPlanOuter"}>
        <Gv>
          {draft && realtyById && (
            <ActivityCsvRowsForm
              invoices={invoices}
              realties={realtyById}
              draft={draft}
              onChange={setDraft}
              onStatusChange={onStatusChange}
            />
          )}
        </Gv>
      </div>
    </Confirm>
  )
}
