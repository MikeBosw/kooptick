import { Button, Theme } from "@material-ui/core"
import React, { MouseEventHandler } from "react"

import { makeStyles } from "@material-ui/core/styles"

const useStyles = makeStyles((theme: Theme) => ({
  squareButton: {
    width: theme.spacing() * 4,
    minWidth: 0,
    paddingLeft: 0,
    paddingRight: 0,
  },
  squareButtonWee: {
    height: theme.spacing() * 3,
    width: theme.spacing() * 3,
    minWidth: 0,
    paddingLeft: 0,
    paddingRight: 0,
  },
}))

const ContainedIconButton: React.FunctionComponent<{
  onClick?: MouseEventHandler
  className?: string
  color?: "primary" | "secondary" | "inherit" | "default"
  disabled?: boolean
  disableElevation?: boolean
  hidden?: boolean
  wee?: boolean
}> = ({ onClick, className, color, children, disabled, disableElevation, hidden, wee }) => {
  const classes = useStyles()
  return (
    <Button
      size={"small"}
      variant={"contained"}
      color={color || "primary"}
      className={`${wee ? classes.squareButtonWee : classes.squareButton}${className ? " " : ""}${
        className || ""
      }`}
      disabled={disabled}
      disableElevation={disableElevation}
      onClick={onClick}
      style={hidden ? { visibility: "hidden" } : {}}
    >
      {children}
    </Button>
  )
}

export default ContainedIconButton
