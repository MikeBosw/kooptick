import React from "react"
import makeStyles from "@mui/styles/makeStyles"

const styles = () => ({
  layout: {},
})

const useStyles = makeStyles(styles)

const Example: React.FunctionComponent<{ property: string }> = ({ property, children }) => {
  const classes = useStyles()
  return (
    <span className={classes.layout}>
      <div>{property}</div>
      <div>{children}</div>
    </span>
  )
}

export default Example
