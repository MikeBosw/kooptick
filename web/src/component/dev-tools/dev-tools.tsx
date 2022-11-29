import React from "react"
import { useKooptianMaybe } from "../../lib/auth/auth-context"
import { Env } from "../../lib/env/env"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { Alerter } from "../../lib/alerts/alerts"
import { AUTH0_BYPASS } from "../../lib/auth/auth-dev"

const DevToolsSignedIn: React.FunctionComponent = () => {
  const { alerter } = useAlerts()
  if (Env.browser && AUTH0_BYPASS) {
    const global = window as unknown as { alerter?: Alerter }
    global.alerter = alerter
  }
  return <span />
}

const DevTools: React.FunctionComponent = () => {
  const kooptian = useKooptianMaybe()
  if (!kooptian) {
    return <span />
  }
  return <DevToolsSignedIn />
}

export default DevTools
