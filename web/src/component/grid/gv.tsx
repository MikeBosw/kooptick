import React from "react"
import { Grid } from "@material-ui/core"
import { LeftOrRight } from "./left-or-right"

const Gv: React.FunctionComponent<LeftOrRight & { squish?: boolean }> = ({
  left,
  right,
  squish,
  children,
}) => {
  return (
    <Grid
      container
      direction={"column"}
      justify={left ? "flex-start" : right ? "flex-end" : "center"}
      alignItems={"stretch"}
      alignContent={left ? "flex-start" : right ? "flex-end" : "stretch"}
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

export default Gv
