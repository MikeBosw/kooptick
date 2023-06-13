import { Button, Theme, Typography } from "@mui/material"
import React, { CSSProperties, MouseEventHandler } from "react"

import makeStyles from "@mui/styles/makeStyles"
import { joinTheTruthy } from "../lib/text/text"

const useStyles = makeStyles((theme: Theme) => ({
  squareButton: {
    width: theme.spacing(4),
    minWidth: 0,
    paddingLeft: 0,
    paddingRight: 0,
  },
  squareButtonSlightlyWee: {
    height: theme.spacing(3.5),
    width: theme.spacing(3.5),
    minWidth: 0,
    paddingLeft: 0,
    paddingRight: 0,
  },
  squareButtonWee: {
    height: theme.spacing(3),
    width: theme.spacing(3),
    minWidth: 0,
    paddingLeft: 0,
    paddingRight: 0,
  },
  container: {
    textAlign: "center",
    color: theme.palette.text.secondary,
  },
  caption: {
    height: theme.spacing(2.625),
  },
  cursorEnabledPrimary: {
    cursor: "pointer",
    "&:hover": {
      color: theme.palette.primary.main,
    },
  },
  cursorEnabledSecondary: {
    cursor: "pointer",
    "&:hover": {
      color: theme.palette.secondary.main,
    },
  },
  cursorEnabledAlt: {
    cursor: "pointer",
    "&:hover": {
      color: "black",
    },
  },
  cursorDisabled: {
    cursor: "default",
  },
  primaryBackground: {
    background: theme.palette.primary.main,
  },
  secondaryBackground: {
    background: theme.palette.secondary.light,
  },
}))

const ContainedIconButton: React.FunctionComponent<{
  onClick?: MouseEventHandler
  className?: string
  buttonClassName?: string
  color?: "primary" | "secondary" | "inherit" | "default"
  disabled?: boolean
  disableElevation?: boolean
  hidden?: boolean
  wee?: boolean | "slightly"
  caption?: string
  style?: CSSProperties
}> = ({
  onClick,
  className,
  buttonClassName,
  color,
  children,
  disabled,
  disableElevation,
  hidden,
  wee,
  caption,
  style,
}) => {
  const classes = useStyles()
  const buttonClass = wee
    ? wee === "slightly"
      ? classes.squareButtonSlightlyWee
      : classes.squareButtonWee
    : classes.squareButton
  const backgroundClass =
    color === "secondary" ? classes.secondaryBackground : classes.primaryBackground
  const cursorClass = disabled
    ? classes.cursorDisabled
    : color === "primary"
      ? classes.cursorEnabledPrimary
      : color === "secondary"
        ? classes.cursorEnabledSecondary
        : classes.cursorEnabledAlt
  return (
    <div style={style} className={joinTheTruthy([classes.container, cursorClass])}>
      <Button
        size={"small"}
        variant={"contained"}
        color={color === "default" ? undefined : color || "primary"}
        className={joinTheTruthy([buttonClass, className, backgroundClass, buttonClassName])}
        disabled={disabled}
        disableElevation={disableElevation}
        onClick={onClick}
        style={hidden ? { visibility: "hidden" } : {}}
      >
        {children}
      </Button>
      {(caption || undefined) && (
        <div className={classes.caption} onClick={disabled ? undefined : onClick}>
          <Typography variant={"caption"}>{caption}</Typography>
        </div>
      )}
    </div>
  )
}

export default ContainedIconButton
