import React, { FunctionComponent, useState } from "react"
import { useImportRefreshStream } from "../../lib/data/integration-ops"
import { Refreshes, RefreshStatusName } from "../../entity/refresh"
import { RefreshInfoBox } from "./refresh-info-box"
import ContainedIconButton from "../contained-icon-button"
import { Error, HourglassEmpty, Sync, ThumbUp, Warning } from "@material-ui/icons"
import { RefreshConfirmBox } from "./refresh-confirm-box"

export const RefreshButton: FunctionComponent = () => {
  const { data, error, loading } = useImportRefreshStream()
  const [showRefreshInfo, setShowRefreshInfo] = useState(false)
  const [showRefreshConfirm, setShowRefreshConfirm] = useState(false)
  let state: "disabled" | "error" | "ready" | RefreshStatusName
  if (loading) {
    state = "disabled"
  } else if (error) {
    state = "error"
  } else if (!data?.refresh) {
    state = "ready"
  } else {
    state = Refreshes.getStatus(data.refresh).name
  }
  console.log("refresh button state:", state)
  const onClick = () => {
    if (state === "ready") {
      setShowRefreshConfirm(true)
    } else {
      setShowRefreshInfo(true)
    }
  }
  return (
    <span>
      <RefreshInfoBox open={showRefreshInfo} onClose={() => setShowRefreshInfo(false)} />
      <RefreshConfirmBox open={showRefreshConfirm} onClose={() => setShowRefreshConfirm(false)} />
      <ContainedIconButton color={"primary"} caption={"Refresh"} onClick={onClick}>
        {state === "underway" || state === "disabled" ? (
          <HourglassEmpty />
        ) : state === "slow" || state === "ackOverdue" ? (
          <Warning style={{ color: "rgb(255,200,0)" }} />
        ) : ["stuck", "error", "failed", "glacial", "rejected"].includes(state) ? (
          <Error style={{ color: "rgb(255,155,0)" }} />
        ) : state === "succeeded" ? (
          <ThumbUp />
        ) : (
          <Sync />
        )}
      </ContainedIconButton>
    </span>
  )
}
