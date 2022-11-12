import React from "react"
import Snackbar from "@material-ui/core/Snackbar"
import MuiAlert, { AlertProps } from "@material-ui/lab/Alert"
import { makeStyles } from "@material-ui/core/styles"
import { Alert } from "../lib/alerts/alerts"
import { useAlerts } from "../lib/alerts/alerts-context"
import Gv from "./grid/gv"
import Gh from "./grid/gh"

const useStyles = makeStyles((theme) => ({
  alertBox: {
    width: theme.spacing() * 50,
  },
  snackbar: {
    zIndex: 10000,
  },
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
    <Snackbar
      className={classes.snackbar}
      open={open}
      autoHideDuration={10000}
      onClose={handleClose}
    >
      <AlertBox className={classes.alertBox} onClose={handleClose} severity={alert.severity}>
        <Gv>
          {alert.message.split("\n").map((s, i) => (
            <Gh key={i}>{s}</Gh>
          ))}
        </Gv>
      </AlertBox>
    </Snackbar>
  )
}
export default AlertPopUp
