import React from "react"
import Gh from "../grid/gh"
import { Typography } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"

const useStyles = makeStyles((theme: Theme) => ({
  cardHeaderContrasting: {
    paddingTop: theme.spacing(),
    paddingLeft: theme.spacing() * 1.5,
    paddingRight: theme.spacing() * 1.5,
    paddingBottom: theme.spacing(),
    borderBottom: "solid 1px rgba(0, 0, 0, 0.06)",
  },
  cardHeaderContrastingText: {
    color: theme.palette.getContrastText(theme.palette.secondary.light),
  },
}))

const CardDescription: React.FunctionComponent<{ children: string | string[] }> = ({
  children,
}) => {
  const classes = useStyles()
  return (
    <div className={classes.cardHeaderContrasting}>
      <Gh>
        <Typography className={classes.cardHeaderContrastingText}>{children}</Typography>
      </Gh>
    </div>
  )
}

export default CardDescription
