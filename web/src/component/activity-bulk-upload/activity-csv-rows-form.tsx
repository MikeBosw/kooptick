import React from "react"
import { ActivitiesFromCsv } from "../../lib/activity/bulk-activity-upload"
import Gv from "../grid/gv"
import Gh from "../grid/gh"

export const ActivityCsvRowsForm: React.FC<{
  onChange: (draft: ActivitiesFromCsv) => void
  draft: ActivitiesFromCsv
}> = ({ onChange, draft }) => {
  return (
    <Gv>
      <Gh spread>Items to be added: {draft.activityByInvoice.size}</Gh>
      <Gh spread>Items missing information: {draft.activitiesIncomplete.size}</Gh>
      <Gh spread>Duplicate items to be ignored: {`${draft.duplicates.length}`}</Gh>
    </Gv>
  )
}
