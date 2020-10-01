import React, { useEffect } from "react"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"

const ErrorText: React.FunctionComponent<{ errorKey: string; error: Error; children: string }> = ({
  errorKey,
  error,
  children,
}) => {
  const { alerter } = useAlerts()
  const { kooptian } = useAuth()
  useEffect(() => {
    alerter.tellAdmin(errorKey, children, kooptian, error)
  }, [errorKey])
  return <div>{children}</div>
}

export default ErrorText
