import React from "react"
import { Grid } from "@material-ui/core"
import { LeftOrRight } from "./left-or-right"
import { toGridItems } from "./gi"

type SquishOrSpacious =
  | { squish?: undefined; spacious: boolean }
  | { squish: boolean; spacious?: undefined }
  | { squish?: undefined; spacious?: undefined }

const Gv: React.FunctionComponent<
  LeftOrRight & SquishOrSpacious & { className?: string; noStretch?: boolean; spread?: boolean }
> = ({ left, right, noStretch, squish, spacious, children, className, spread }) => {
  return (
    <Grid
      container
      direction={"column"}
      justifyContent={
        left ? "flex-start" : right ? "flex-end" : spread ? "space-between" : "center"
      }
      alignItems={noStretch ? "center" : "stretch"}
      alignContent={
        left
          ? "flex-start"
          : right
            ? "flex-end"
            : spread
              ? "space-between"
              : noStretch
                ? "center"
                : "stretch"
      }
      spacing={squish ? 0 : spacious ? 2 : 1}
      className={className}
    >
      {toGridItems(children)}
    </Grid>
  )
}

export default Gv
