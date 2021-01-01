import React, { ReactNode } from "react"
import { Grid } from "@material-ui/core"

const Gi: React.FunctionComponent = ({ children }) => {
  return <Grid item>{children}</Grid>
}

export const toGridItems = (children: ReactNode): ReactNode => {
  const loneChildClassName =
    (!Array.isArray(children) &&
      (children as { props?: { className?: string } })?.props?.className) ||
    undefined
  return !Array.isArray(children) ? (
    <Grid item style={loneChildClassName ? { padding: 0 } : {}} className={loneChildClassName}>
      {children}
    </Grid>
  ) : (
    React.Children.map(
      children.filter((c) => !!c),
      (c, i) => {
        const childClassName = (c as { props?: { className?: string } } | undefined)?.props
          ?.className
        return (
          <Grid
            item
            key={i}
            style={childClassName ? { padding: 0 } : {}}
            className={childClassName}
          >
            {c}
          </Grid>
        )
      }
    )
  )
}

export default Gi
