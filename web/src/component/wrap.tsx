import React from "react"
import { Card, CardContent } from "@material-ui/core"

export const EmptyShell: React.FunctionComponent = ({ children }) => <span>{children}</span>

export const CardShell: React.FunctionComponent = ({ children }) => (
  <Card>
    <CardContent>{children}</CardContent>
  </Card>
)
