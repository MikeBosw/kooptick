import React from "react"
import { Divider, LinearProgress } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"

const useStyles = makeStyles(() => ({
  divider: {
    height: "4px",
  },
}))

export const LoadingBar: React.FunctionComponent<{ loadingNextView: boolean }> = ({
  loadingNextView,
}) => {
  const classes = useStyles()
  return (
    <div style={{ height: "0.25em" }}>
      {loadingNextView ? (
        <LinearProgress variant={"indeterminate"} value={100} />
      ) : (
        <Divider className={classes.divider} />
      )}
    </div>
  )
}
