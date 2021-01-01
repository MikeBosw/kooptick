import React from "react"
import { Grid } from "@material-ui/core"
import { LeftOrRight } from "./left-or-right"

type SquishOrSpacious =
  | { squish?: undefined; spacious: true }
  | { squish: true; spacious?: undefined }
  | { squish?: undefined; spacious?: undefined }

const Gv: React.FunctionComponent<LeftOrRight & SquishOrSpacious & { className?: string }> = ({
  left,
  right,
  squish,
  spacious,
  children,
  className,
}) => {
  return (
    <Grid
      container
      direction={"column"}
      justify={left ? "flex-start" : right ? "flex-end" : "center"}
      alignItems={"stretch"}
      alignContent={left ? "flex-start" : right ? "flex-end" : "stretch"}
      spacing={squish ? 0 : spacious ? 2 : 1}
      className={className}
    >
      {!Array.isArray(children) ? (
        <Grid item className={(children as { props?: { className?: string } })?.props?.className}>
          {children}
        </Grid>
      ) : (
        React.Children.map(
          children.filter((c) => !!c),
          (c, i) => (
            <Grid
              item
              key={i}
              className={(c as { props?: { className?: string } } | undefined)?.props?.className}
            >
              {c}
            </Grid>
          )
        )
      )}
    </Grid>
  )
}

export default Gv
