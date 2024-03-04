import React, { FunctionComponent } from "react"
import {
  useDeleteImportRefreshRequest,
  useImportRefreshStream,
} from "../../lib/data/integration-ops"
import { useAuth } from "../../lib/auth/auth-context"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { Refreshes } from "../../entity/refresh"
import moment from "moment"
import Announce from "../announce/announce"
import Gv from "../grid/gv"
import { Typography } from "@mui/material"
import { IntegrationAwaitView } from "../integration/integration-await-view"

export const RefreshInfoBox: FunctionComponent<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { data, error } = useImportRefreshStream()
  const { loading: loadingAuth, signingIn } = useAuth()
  const { alerter } = useAlerts()
  const deleteImportRefreshRequest = useDeleteImportRefreshRequest()
  if (!error && !data?.refresh) {
    return <span />
  }
  let title: string
  let uhOh: boolean
  let alert: { key: string; message: string } | undefined
  let deleteOnClose: boolean
  let isUnderway = false
  const messages: Array<string> = []
  if (error && !loadingAuth && !signingIn) {
    title = "Unable to refresh at this time."
    messages.push("Please contact help@kooptick.com and include the message below.")
    messages.push(error.message)
    alert = { key: "kooptian unable to query refreshes", message: error.message }
    uhOh = true
    deleteOnClose = false
  } else {
    if (!data?.refresh || loadingAuth || signingIn) {
      title = "Loading Kooptick."
      messages.push("Kooptick is loading right now.")
      messages.push("Once it has finished, you can use the refresh feature.")
      uhOh = false
    } else {
      const state = Refreshes.getStatus(data.refresh)
      const secsAgo = data.refresh.when_terminated
        ? Math.round(moment().diff(moment(data.refresh.when_terminated), "seconds"))
        : 0
      uhOh = state.name !== "succeeded" && state.name !== "underway"
      switch (state.name) {
      case "ackOverdue":
        title = "Progress is suspiciously slow."
        messages.push("Refreshes may not be available right now.")
        messages.push("Kooptick has been notified of this issue.")
        messages.push("If the problem persists, please email help@kooptick.com.")
        alert = {
          key: "refresh not acked fast enough",
          message: `refresh not acked in ${Math.round(
            moment().diff(moment(data.refresh.when_requested), "seconds")
          )}s`,
        }
        deleteOnClose = true
        isUnderway = true
        break
      case "rejected":
        title = "Refresh is not available just yet."
        messages.push(state.remark)
        alert = { key: "refresh rejected", message: state.remark }
        deleteOnClose = true
        break
      case "failed":
      case "stuck":
        title = "Refresh did not succeed."
        messages.push("An error occurred. Sorry!")
        messages.push("Kooptick has been notified of this issue.")
        messages.push("If it happens again, please email help@kooptick.com.")
        alert = { key: `refresh ${state.name}`, message: "refresh failed" }
        deleteOnClose = true
        break
      case "underway":
        title = "Your refresh is underway."
        messages.push("Kooptick is now loading your latest Hostfully info.")
        messages.push(
          `You began this refresh at ${moment(data.refresh.when_requested)
            .toDate()
            .toLocaleTimeString()}.`
        )
        isUnderway = true
        break
      case "slow":
        title = "Refresh is taking a while."
        messages.push("The refresh is taking a while, but is making progress.")
        isUnderway = true
        break
      case "glacial":
        title = "Refresh is taking way too long."
        messages.push("The refresh is making progress, but it's taking a long time.")
        messages.push("If this happens again, please email help@kooptick.com.")
        messages.push("Kooptick has been notified of this issue.")
        alert = {
          key: "refresh is taking a looong time",
          message: `refresh has taken way too long (${Math.round(
            moment(data.refresh.when_requested).diff(moment(), "seconds")
          )}s)`,
        }
        isUnderway = true
        break
      case "succeeded":
        title = "Refresh completed just now."
        messages.push(`Data was refreshed ${secsAgo} ${secsAgo === 1 ? "" : "seconds"} ago.`)
        deleteOnClose = true
        break
      }
    }
  }
  if (alert) {
    alerter.alertAdmin(alert.key, alert.message, error)
  }
  const doClose = () => {
    if (deleteOnClose && data && data.refresh) {
      deleteImportRefreshRequest(data.refresh).catch((e) => {
        alerter.alertAdmin(
          "failed to delete import refresh request, Kooptian will be unable to launch new refreshes",
          e.message,
          e
        )
        console.error("failed to delete import refresh request", e)
      })
    }
    onClose()
  }
  return (
    <Announce open={open} onClose={doClose} title={title} warning={uhOh}>
      <Gv>
        {messages.map((value, index) => (
          <div key={index}>
            <Typography>{value}</Typography>
          </div>
        ))}
        {isUnderway && <IntegrationAwaitView beganImport={true} embed={true} />}
      </Gv>
    </Announce>
  )
}
