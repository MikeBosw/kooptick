import React from "react"
import Gh from "../grid/gh"
import { Typography } from "@mui/material"

export const FeatureRow: React.FunctionComponent<{ mode: "a" | "b"; className?: string }> = ({
  mode,
  className,
  children,
}) => (
  <div
    className={className}
    style={{
      width: "100%",
      padding: "4px",
      letterSpacing: "0.04em",
      background: mode === "a" ? "rgb(0,0,0,0.0625)" : "",
    }}
  >
    <Gh squish>{children}</Gh>
  </div>
)
