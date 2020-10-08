import React, { useContext } from "react"
import { AlertState } from "./alerts"
import { be } from "../nulls"

const noAlerts = (): AlertState | undefined => {
  return undefined
}

export const AlertsContext: React.Context<AlertState | undefined> = React.createContext(noAlerts())
export const AlertsProvider = AlertsContext.Provider
export const useAlerts: () => AlertState = () => be(useContext(AlertsContext))
