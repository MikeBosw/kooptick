import React, { useContext } from "react"
import { AlertState } from "../lib/alerts"
import { mustBe } from "../lib/nulls"

const noAlerts = (): AlertState | undefined => {
  return undefined
}

export const AlertStateContext: React.Context<AlertState | undefined> = React.createContext(
  noAlerts()
)
export const AlertStateProvider = AlertStateContext.Provider
export const useAlerts: () => AlertState = () => mustBe(useContext(AlertStateContext))
