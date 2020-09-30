import React from "react"
import { makeStyles } from "@material-ui/core/styles"
import AlertPopUp from "./alert"
import { useAlerts } from "../lib/alerts/alerts-context"

const styles = () => ({
  layout: {},
})

const useStyles = makeStyles(styles)

const Layout: React.FunctionComponent = ({ children }) => {
  const classes = useStyles()
  const { alerts } = useAlerts()
  return (
    <span className={classes.layout}>
      <span>{children}</span>
      {!!alerts.length && <AlertPopUp alert={alerts[alerts.length - 1]} />}
    </span>
  )
}

export default Layout
