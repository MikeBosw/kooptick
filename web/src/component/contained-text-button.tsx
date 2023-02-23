import { Button, Theme } from "@mui/material"
import React, { MouseEventHandler } from "react"
import makeStyles from "@mui/styles/makeStyles"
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
  component?: React.ElementType
}> = ({
  onClick,
  className,
  color,
  children,
  disabled,
  disableElevation,
  hidden,
  size,
  component,
}) => {
  const classes = useStyles()
  const backgroundClass =
    color === "secondary" ? classes.secondaryBackground : classes.primaryBackground
  const extraProps = component ? { component } : {}
  return (
    <Button
      size={size || "small"}
      variant={"contained"}
      color={color === "default" ? undefined : color || "primary"}
      className={joinTheTruthy([className, backgroundClass])}
      disabled={disabled}
      disableElevation={disableElevation}
      onClick={onClick}
      style={hidden ? { visibility: "hidden" } : {}}
      {...extraProps}
    >
      {children}
    </Button>
  )
}

export default ContainedTextButton
