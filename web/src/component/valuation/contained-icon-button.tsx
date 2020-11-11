import { EditRounded, SvgIconComponent } from "@material-ui/icons"
import { Button } from "@material-ui/core"
import React from "react"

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

const ContainedIconButton: React.FunctionComponent<{ color?: "primary" | "secondary" }> = ({
  color,
  children,
}) => {
  const classes = useStyles()
  return (
    <Button
      size={"small"}
      variant={"contained"}
      color={color || "primary"}
      className={classes.squareButton}
    >
      {children}
    </Button>
  )
}

export default ContainedIconButton
