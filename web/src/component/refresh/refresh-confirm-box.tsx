import React, { FunctionComponent } from "react"
import { useCreateImportRefreshRequest, useImportStream } from "../../lib/data/integration-ops"
import moment from "moment"
import Gv from "../grid/gv"
import { Typography } from "@material-ui/core"
import Confirm from "../confirm/confirm"

export const RefreshConfirmBox: FunctionComponent<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { data, error, loading } = useImportStream()
  const createImportRefreshRequest = useCreateImportRefreshRequest()
  if (error || loading) {
    return <span />
  }
  const didSucceed = data?.import?.most_recent_succeeded
  const whenAttempted = data?.import?.most_recent_attempt_ts
  const whenRefreshed = (didSucceed && whenAttempted && moment(whenAttempted).toDate()) || undefined
  const lastRefreshTime = whenRefreshed && `${whenRefreshed.toLocaleTimeString()}`
  const lastRefreshDate = whenRefreshed && `${whenRefreshed.toLocaleDateString()}`
  let lastRefresh: string
  if (lastRefreshDate !== moment().toDate().toLocaleDateString()) {
    lastRefresh = `${lastRefreshTime} on ${lastRefreshDate}`
  } else {
    lastRefresh = `${lastRefreshTime}`
  }
  const onConfirm = () => {
    createImportRefreshRequest()
      .then(() => {
        console.log("submitted new refresh request")
      })
      .catch((e) => {
        console.log("got this error:", e)
      })
    onClose()
    return
  }
  return (
    <Confirm
      open={open}
      onConfirm={onConfirm}
      onCancel={onClose}
      title={"Refresh data from Hostfully?"}
    >
      <Gv>
        <div>
          {whenRefreshed && <Typography>{`Your last refresh was at ${lastRefresh}.`}</Typography>}
        </div>
      </Gv>
    </Confirm>
  )
}
