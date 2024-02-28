import React from "react"
import Confirm from "../confirm/confirm"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { Typography } from "@mui/material"

export type CsvProgress = "creating" | "linking" | "done" | { error: string } | undefined

export const ReviewCsvProgress: React.FC<{
  progress: CsvProgress
  abort: () => void
}> = ({ progress, abort }) => {
  const canExit = progress !== "creating" && progress !== "linking"
  return (
    <Confirm
      open={!!progress}
      onConfirm={abort}
      onCancel={canExit ? abort : () => undefined}
      canConfirm={canExit}
      hideCancelButton={true}
      title={"CSV upload progress"}
    >
      <Gv>
        <Gh>
          {progress === "creating" && "Creating activities..."}
          {progress === "linking" && "Linking activities to invoices..."}
          {progress === "done" && "Done!"}
          {progress && progress !== "done" && progress !== "creating" && progress !== "linking" && (
            <Typography>{progress.error}</Typography>
          )}
        </Gh>
      </Gv>
    </Confirm>
  )
}
