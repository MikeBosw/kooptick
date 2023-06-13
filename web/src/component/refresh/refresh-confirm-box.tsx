import React, { FunctionComponent, useState } from "react"
import { useCreateImportRefreshRequest, useImportStream } from "../../lib/data/integration-ops"
import moment from "moment"
import Gv from "../grid/gv"
import { Checkbox, Collapse, FormControlLabel, Radio, RadioGroup, Typography } from "@mui/material"
import Confirm from "../confirm/confirm"
import { useAlerts } from "../../lib/alerts/alerts-context"
import Gh from "../grid/gh"
import { Help, QuestionMark } from "@mui/icons-material"
import ContainedIconButton from "../contained-icon-button"
import makeStyles from "@mui/styles/makeStyles"

const useStyles = makeStyles((theme) => ({
  helpButton: {
    backgroundColor: theme.palette.success.main,
    "&:hover": {
      backgroundColor: theme.palette.success.dark,
    },
  },
}))

const ENABLE_INVOICE_REFRESH_MOCK_UP = new Date().getTime() < 0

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
    >
      <Gv>
        {ENABLE_INVOICE_REFRESH_MOCK_UP && whenRefreshed && (
          <Gv>
            <Gh>
              {" "}
              <RadioGroup>
                <FormControlLabel
                  checked={!modifyInvoices}
                  onClick={() => {
                    setModifyInvoices(false)
                  }}
                  control={<Radio />}
                  label={
                    <Typography variant={"body1"}>Leave existing invoices untouched.</Typography>
                  }
                />
                <FormControlLabel
                  checked={modifyInvoices}
                  onClick={() => {
                    setModifyInvoices(true)
                  }}
                  control={<Radio color={"secondary"} />}
                  label={
                    <Gh>
                      <Typography variant={"body1"}>Apply changes to existing invoices.</Typography>
                      <ContainedIconButton
                        wee={"slightly"}
                        buttonClassName={classes.helpButton}
                        onClick={(e) => {
                          e.stopPropagation()
                        }}
                      >
                        <QuestionMark />
                      </ContainedIconButton>
                    </Gh>
                  }
                />
              </RadioGroup>
            </Gh>
            <div />
            <div />
          </Gv>
        )}
        <div>
          {whenRefreshed && (
            <Typography variant={"body1"}>{`Your last refresh was at ${lastRefresh}.`}</Typography>
          )}
        </div>
      </Gv>
    </Confirm>
  )
}
