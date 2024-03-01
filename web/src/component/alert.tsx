import React from "react"
import Snackbar from "@mui/material/Snackbar"
import MuiAlert, { AlertProps } from "@mui/material/Alert"
import makeStyles from "@mui/styles/makeStyles"
import { Alert } from "../lib/alerts/alerts"
import { useAlerts } from "../lib/alerts/alerts-context"
import Gv from "./grid/gv"
import Gh from "./grid/gh"

const useStyles = makeStyles((theme) => ({
  alertBox: {
    width: theme.spacing(50),
  },
  snackbar: {
    zIndex: 10000,
  },
}))

const AlertBox: React.FunctionComponent<AlertProps> = (props) => {
  const { children, ...rest } = props
  return (
    <MuiAlert elevation={6} variant="filled" {...rest}>
      {children}
    </MuiAlert>
  )
}

const AlertPopUp: React.FunctionComponent<{ alert: Alert }> = ({ alert }) => {
  const [open, setOpen] = React.useState(true)
  const { alerter } = useAlerts()
  const classes = useStyles()

  const handleClose = () => {
    setOpen(false)
    setTimeout(() => alerter.clearAlert(alert), 350)
  }

  return (
    <Snackbar
      className={classes.snackbar}
      open={open}
      autoHideDuration={alert.timeout || 10_000}
      onClose={handleClose}
      transitionDuration={300}
    >
      <div>
        <AlertBox
          color={
            alert.severity === "info" ? "info" : alert.severity === "warning" ? "warning" : "error"
          }
        >
          <Gv>
            {alert.message.split("\n").map((s, i) => (
              <Gh key={i}>
                <div>{s}</div>
              </Gh>
            ))}
          </Gv>
        </AlertBox>
      </div>
    </Snackbar>
  )
}
export default AlertPopUp
