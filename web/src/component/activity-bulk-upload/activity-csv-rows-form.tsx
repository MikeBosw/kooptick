import React from "react"
import { ActivitiesFromCsv } from "../../lib/activity/bulk-activity-upload"

export const ActivityCsvRowsForm: React.FC<{
  onChange: (draft: ActivitiesFromCsv) => void
  draft: ActivitiesFromCsv | undefined
}> = ({ onChange, draft }) => null
