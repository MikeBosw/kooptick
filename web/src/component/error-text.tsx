import React, { useEffect } from "react"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import { HELP } from "../lib/alerts/help"

const ErrorText: React.FunctionComponent<{ errorKey: string; error: Error; children: string }> = ({
  errorKey,
  error,
  children,
}) => {
  const { alerter } = useAlerts()
  const { kooptian } = useAuth()
  useEffect(() => {
    alerter.tellAdmin(errorKey, children, kooptian || null, error)
  }, [errorKey])
  return (
    <div style={{ textAlign: "center" }}>
      <p>{children}</p>
      <p>Sorry! Please contact {HELP} for help.</p>
    </div>
  )
}

export default ErrorText
