import React, { CSSProperties } from "react"
import Gh from "./grid/gh"
import { Theme } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import { joinTheTruthy } from "../lib/text/text"

const useStyles = makeStyles((theme: Theme) => ({
  cardHeaderContrasting: {
    paddingTop: theme.spacing(),
    paddingLeft: theme.spacing() * 1.5,
    paddingRight: theme.spacing() * 1.5,
    paddingBottom: theme.spacing(),
    borderBottom: "solid 1px rgba(0, 0, 0, 0.06)",
  },
  cardHeaderBorderless: {
    paddingTop: theme.spacing(),
    paddingLeft: theme.spacing() * 1.5,
    paddingRight: theme.spacing() * 1.5,
    paddingBottom: theme.spacing(),
    borderBottom: "solid 1px rgba(0, 0, 0, 0)",
  },
  cardHeaderContrastingText: {
    color: theme.palette.getContrastText(theme.palette.secondary.light),
  },
}))

const CardDescription: React.FunctionComponent<{
  underBorder?: boolean
  style?: CSSProperties
  className?: string
}> = ({ underBorder, children, style, className }) => {
  const classes = useStyles()
  return (
    <div
      style={style}
      className={joinTheTruthy([
        underBorder === false ? classes.cardHeaderBorderless : classes.cardHeaderContrasting,
        className,
      ])}
    >
      <Gh>
        <span className={classes.cardHeaderContrastingText}>{children}</span>
      </Gh>
    </div>
  )
}

export default CardDescription
