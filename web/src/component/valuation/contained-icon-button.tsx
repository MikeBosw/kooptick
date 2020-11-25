import { EditRounded, SvgIconComponent } from "@material-ui/icons"
import { Button } from "@material-ui/core"
import React, { MouseEventHandler } from "react"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"

const useStyles = makeStyles((theme: Theme) => ({
  squareButton: {
    width: theme.spacing() * 4,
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
}> = ({ onClick, className, color, children, disabled, disableElevation, hidden }) => {
  const classes = useStyles()
  return (
    <Button
      size={"small"}
      variant={"contained"}
      color={color || "primary"}
      className={`${classes.squareButton}${className ? " " : ""}${className || ""}`}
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
