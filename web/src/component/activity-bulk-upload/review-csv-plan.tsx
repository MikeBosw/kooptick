import React, { useCallback, useEffect, useRef, useState } from "react"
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
  const dialogContentRef = useRef<HTMLElement>(null)
  const invoices = new Map<string, InvoiceStubActivities>()
  invoicesArray?.forEach((i) => {
    invoices.set(i.id, i)
  })
  const [draft, setDraft] = useState(activities)
  const excluded = useRef(new Set<ActivityFromCsv["row"]>())
  const onConfirmDraft = useCallback(() => {
    const copy = draft && { ...draft, excluded: excluded.current }
    setDraft(undefined)
    onConfirm(copy || false)
  }, [onConfirm, draft])
  // Whenever the Kooptian unchecks or checks a row, the scroll gets out of whack - even if only the changed row gets
  // re-rendered and not the others. This scrollTopRejigger and everything having to do with it is a hack to fix that.
  const [scrollTopRejigger, setScrollTopRejigger] = useState<number>()
  useEffect(() => {
    if (scrollTopRejigger === undefined) {
      return
    }
    const timeout = setTimeout(() => {
      dialogContentRef.current?.scrollTo({ top: scrollTopRejigger })
    }, 100)
    setScrollTopRejigger(undefined)
    return () => clearTimeout(timeout)
  }, [dialogContentRef, scrollTopRejigger, setScrollTopRejigger])
  const onStatusChange = useCallback(
    (status, which) => {
      if (status === "included") {
        excluded.current.delete(which.row)
      } else {
        excluded.current.add(which.row)
      }
      setScrollTopRejigger(dialogContentRef.current?.scrollTop)
    },
    [excluded, dialogContentRef, setScrollTopRejigger]
  )
  const problem = draft && !draft.activityByInvoice.size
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
      dialogContentRef={dialogContentRef}
    >
      <div id={"reviewCsvPlanOuter"}>
        <Gv>
          {draft && (
            <ActivityCsvRowsForm
              invoices={invoices}
              realties={new Map(realties.map((r) => [r.id, r]))}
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
