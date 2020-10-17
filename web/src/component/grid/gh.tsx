import React from "react"
import { Grid } from "@material-ui/core"
import { LeftOrRightOrSpread } from "./left-or-right"

const Gh: React.FunctionComponent<LeftOrRightOrSpread & { squish?: boolean }> = ({
  left,
  right,
  spread,
  squish,
  children,
}) => {
  return (
    <Grid
      container
      direction={"row"}
      justify={left ? "flex-start" : right ? "flex-end" : spread ? "space-between" : "center"}
      alignItems={"center"}
      alignContent={"center"}
      spacing={squish ? 0 : 1}
    >
      {!Array.isArray(children) ? (
        <Grid item>{children}</Grid>
      ) : (
        children.map((c, i) => (
          <Grid item key={i}>
            {c}
          </Grid>
        ))
      )}
    </Grid>
  )
}

export default Gh
