import React from "react"
import { Grid } from "@material-ui/core"
import { LeftOrRightOrSpread } from "./left-or-right"
import { toGridItems } from "./gi"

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
      justifyContent={
        left ? "flex-start" : right ? "flex-end" : spread ? "space-between" : "center"
      }
      alignItems={"center"}
      alignContent={"center"}
      spacing={squish ? 0 : 1}
    >
      {toGridItems(children)}
    </Grid>
  )
}

export default Gh
