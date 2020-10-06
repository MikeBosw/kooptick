import React, { useEffect } from "react"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import { HELP } from "../lib/alerts/help"
import { Grid } from "@material-ui/core"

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
    <Grid container alignContent={"center"} alignItems={"center"} direction={"column"} spacing={2}>
      <Grid item>{children}</Grid>
      <Grid item>Sorry about that! Please contact {HELP} for help.</Grid>
    </Grid>
  )
}

export default ErrorText
