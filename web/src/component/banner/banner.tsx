import CardDescription from "../card-description"
import React from "react"

import { makeStyles } from "@material-ui/core/styles"

const useStyles = makeStyles(() => ({
  banner: {
    border: "solid 1px rgb(0, 0, 0, 0.09)",
    background: "rgb(0,0,0,0.06)",
  },
}))

const Banner: React.FunctionComponent<{ value: string }> = ({ value }) => {
  const classes = useStyles()
  return (
    <CardDescription className={classes.banner} underBorder={false}>
      {value}
    </CardDescription>
  )
}
export default Banner
