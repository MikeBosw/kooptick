import React from "react"
import { Card, CardContent } from "@mui/material"

export const EmptyShell: React.FunctionComponent = ({ children }) => <span>{children}</span>

export const CardShell: React.FunctionComponent = ({ children }) => (
  <Card>
    <CardContent>{children}</CardContent>
  </Card>
)
