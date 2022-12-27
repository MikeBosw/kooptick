import React from "react"
import stylez from "../styles/Home.module.css"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import { joinTheTruthy } from "../lib/text/text"
import { useIsCramped } from "../lib/screen"

const useStyles = makeStyles((theme: Theme) => ({
  primary: {
    color: theme.palette.primary.main,
  },
  secondary: {
    color: theme.palette.secondary.main,
    marginLeft: "0.05em",
    marginRight: "0.05em",
  },
  logoText: {
    fontSize: "4.5rem",
    fontWeight: 300,
    textShadow: "1px 1px 0 rgba(0, 0, 0, 0.1), 2px 2px 0 rgba(0, 0, 0, 0.1);",
  },
}))

const Logo: React.FunctionComponent<{ landing?: boolean }> = ({ landing }) => {
  const classes = useStyles()
  const cramped = useIsCramped()
  return (
    <h1 className={stylez.title}>
      <span
        style={landing && !cramped ? { fontSize: "4.5rem" } : {}}
        className={joinTheTruthy([stylez.fun, classes.logoText])}
      >
        <span className={classes.secondary}>K</span>
        <span className={classes.secondary}>o</span>
        <span className={classes.secondary}>o</span>
        <span className={classes.secondary}>p</span>
        <span className={classes.secondary}>t</span>
        <span className={classes.secondary}>i</span>
        <span className={classes.secondary}>c</span>
        <span className={classes.secondary}>k</span>
      </span>
    </h1>
  )
}

export default Logo
