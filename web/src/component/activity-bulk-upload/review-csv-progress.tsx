import React from "react"
import { ActivitiesFromCsv } from "../../lib/activity/bulk-activity-upload"
import Confirm from "../confirm/confirm"
import Gv from "../grid/gv"
import Gh from "../grid/gh"

export type CsvProgress = "creating" | "linking" | "done" | { error: string } | undefined

export const ReviewCsvProgress: React.FC<{
  activities: ActivitiesFromCsv | undefined
  progress: CsvProgress
  abort: () => void
}> = ({ progress, abort, activities }) => {
  const numActivities = activities
    ? Array.from(activities.activityByInvoice.values())
      .map((a) => a.length)
      .reduce((a, b) => a + b)
    : 0
  const numInvoices = activities?.activityByInvoice.size || 0
  return (
    <Confirm
      open={!!progress && numInvoices > 0 && numActivities > 0}
      onConfirm={abort}
      onCancel={abort}
      canConfirm={progress !== "creating" && progress !== "linking"}
      hideCancelButton={true}
      title={"Uploading items..."}
    >
      <Gv>
        <Gh>
          {progress === "creating" && `Creating up to ${numActivities} activities...`}
          {progress === "linking" &&
            `Linking ${numActivities} activities to ${numInvoices} invoices...`}
          {progress === "done" && "Done!"}
          {progress &&
            progress !== "done" &&
            progress !== "creating" &&
            progress !== "linking" &&
            progress.error}
        </Gh>
      </Gv>
    </Confirm>
  )
}
