import React, { FunctionComponent, useState } from "react"
import { useCreateImportRefreshRequest, useImportStream } from "../../lib/data/integration-ops"
import moment from "moment"
import Gv from "../grid/gv"
import { Typography } from "@mui/material"
import Confirm from "../confirm/confirm"
import { useAlerts } from "../../lib/alerts/alerts-context"
import makeStyles from "@mui/styles/makeStyles"
import Gh from "../grid/gh"

const useStyles = makeStyles((theme) => ({
  helpButton: {
    backgroundColor: theme.palette.success.main,
    "&:hover": {
      backgroundColor: theme.palette.success.dark,
    },
  },
  lastRefreshNotice: {
    color: theme.palette.primary.dark,
  },
}))

export const RefreshConfirmBox: FunctionComponent<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const classes = useStyles()
  const { alerter } = useAlerts()
  const { data, error, loading } = useImportStream()
  const createImportRefreshRequest = useCreateImportRefreshRequest()
  const whenRefreshedTs = data?.import?.most_recent_success_ts || undefined
  const [modifyInvoices, setModifyInvoices] = useState(false)

  if (error || loading) {
    return <span />
  }
  const whenRefreshed = (whenRefreshedTs && moment(whenRefreshedTs).toDate()) || undefined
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
        alerter.mentionToAdmin("submitted new refresh request")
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
      footer={
        <Typography variant={"body2"}>
          <span
            className={classes.lastRefreshNotice}
          >{`Your last refresh was at ${lastRefresh}.`}</span>
        </Typography>
      }
    >
      <Gv>
        {whenRefreshed && (
          <Gv spread>
            <Typography variant={"body1"}>
              All existing invoices are protected. They will not be modified.
            </Typography>
            <span />
            <Gh left>
              <Typography variant={"body1"}>
                Only future invoices that you create will reflect the new data.
              </Typography>
            </Gh>
            <span />
          </Gv>
        )}
      </Gv>
    </Confirm>
  )
}
