import { Button } from "@material-ui/core"
import React, { MouseEventHandler } from "react"
import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import { joinTheTruthy } from "../lib/text/text"

const useStyles = makeStyles((theme: Theme) => ({
  primaryBackground: {
    background: theme.palette.primary.light,
  },
  secondaryBackground: {
    background: theme.palette.secondary.light,
  },
}))
const ContainedTextButton: React.FunctionComponent<{
  onClick?: MouseEventHandler
  className?: string
  color?: "primary" | "secondary" | "inherit" | "default"
  disabled?: boolean
  disableElevation?: boolean
  hidden?: boolean
  size?: "small" | "medium"
}> = ({ onClick, className, color, children, disabled, disableElevation, hidden, size }) => {
  const classes = useStyles()
  const backgroundClass =
    color === "secondary" ? classes.secondaryBackground : classes.primaryBackground
  return (
    <Button
      size={size || "small"}
      variant={"contained"}
      color={color || "primary"}
      className={joinTheTruthy([className, backgroundClass])}
      disabled={disabled}
      disableElevation={disableElevation}
      onClick={onClick}
      style={hidden ? { visibility: "hidden" } : {}}
    >
      {children}
    </Button>
  )
}

export default ContainedTextButton
