import React from "react"
import Snackbar from "@material-ui/core/Snackbar"
import MuiAlert, { AlertProps } from "@material-ui/lab/Alert"
import { makeStyles } from "@material-ui/core/styles"
import { Alert } from "../lib/alerts/alerts"
import { useAlerts } from "../lib/alerts/alerts-context"

const useStyles = makeStyles(() => ({
  alertBox: {},
}))

const AlertBox = (props: AlertProps) => <MuiAlert elevation={6} variant="filled" {...props} />

const AlertPopUp: React.FunctionComponent<{ alert: Alert }> = ({ alert }) => {
  const [open, setOpen] = React.useState(true)
  const { alerter } = useAlerts()
  const classes = useStyles()

  const handleClose = () => {
    setOpen(false)
    alerter.clearAlert(alert)
  }

  return (
    <Snackbar open={open} autoHideDuration={6000} onClose={handleClose}>
      <AlertBox className={classes.alertBox} onClose={handleClose} severity={alert.severity}>
        {alert.message}
      </AlertBox>
    </Snackbar>
  )
}
export default AlertPopUp
