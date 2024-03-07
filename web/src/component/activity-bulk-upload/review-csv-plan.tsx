import React, { useCallback, useMemo, useRef, useState } from "react"
import { RealtyLite } from "../../entity/realty"
import { ActivitiesFromCsv, ActivityFromCsv } from "../../lib/activity/bulk-activity-upload"
import Confirm from "../confirm/confirm"
import Gv from "../grid/gv"
import { ActivityCsvRowsForm } from "./activity-csv-rows-form"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"

function getProblem(
  draft: ActivitiesFromCsv,
  excluded: ReadonlySet<ActivityFromCsv["row"]>
): string | undefined {
  if (!draft.activityByInvoice.size) {
    return "Information appears to be missing."
  }
  const eligible = Array.from(draft.activityByInvoice.values())
    .map((a) => a.filter((v) => !v.duplicate).length)
    .reduce((a, b) => a + b, 0)
  if (eligible === 0) {
    return "Everything has already been added."
  }
  if (eligible - excluded.size === 0) {
    return "Nothing to add."
  }
  return undefined
}

function toRealtyById(realties: readonly RealtyLite[]) {
  const map = new Map(realties.filter((r) => !r.archived).map((r) => [r.id, r]))
  realties
    .filter((r) => r.archived)
    .forEach((r) => {
      if (map.has(r.id)) {
        return
      }
      map.set(r.id, r)
    })
  return map
}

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
  const [draftState, setDraft] = useState(activities)
  const draft = draftState || activities
  const [excluded, setExcluded] = useState(draft?.excluded || new Set<ActivityFromCsv["row"]>())
  const onConfirmDraft = useCallback(() => {
    const copy = draft && { ...draft, excluded }
    console.log("excluded:", { excluded })
    setDraft(undefined)
    onConfirm(copy || false)
  }, [onConfirm, draft, excluded])
  const onStatusChange = useCallback(
    (status, which) => {
      const copy = new Set(excluded)
      if (status === "included") {
        copy.delete(which.row)
      } else {
        copy.add(which.row)
      }
      // whenever the Kooptian checked a box in the activities table, the table's scroll position would jigger. heinous.
      // bewilderingly, the act of simply *reading* the following value manages to fix that problem, at least in dev:
      if (Number.isNaN(dialogContentRef.current?.scrollTop || 0)) {
        // ...and if this fix doesn't work in prod, we can add an effect that incessantly checks the scroll position and
        // restores it when needed.
        console.log("this never happens")
      }
      // the fact we trigger a re-render, also, resolves the scroll issue, I believe, obviating the fix above. keeping
      // the fix anyway in case we decide to avoid triggering a re-render.
      setExcluded(copy)
    },
    [excluded, dialogContentRef]
  )
  const problem = draft && getProblem(draft, excluded)
  const onCancel = useCallback(() => {
    setDraft(undefined)
    onConfirm(false)
  }, [onConfirm])
  const realtyById = useMemo(() => realties && toRealtyById(realties), [realties])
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
      footer={problem}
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
