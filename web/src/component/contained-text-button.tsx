import { Button } from "@material-ui/core"
import React, { MouseEventHandler } from "react"

const ContainedTextButton: React.FunctionComponent<{
  onClick?: MouseEventHandler
  className?: string
  color?: "primary" | "secondary" | "inherit" | "default"
  disabled?: boolean
  disableElevation?: boolean
  hidden?: boolean
}> = ({ onClick, className, color, children, disabled, disableElevation, hidden }) => {
  return (
    <Button
      size={"small"}
      variant={"contained"}
      color={color || "primary"}
      className={`${className ? " " : ""}${className || ""}`}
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
