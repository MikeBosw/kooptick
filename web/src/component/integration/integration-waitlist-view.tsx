import React from "react"
import { Card, CardContent } from "@mui/material"
import Gv from "../grid/gv"

export const IntegrationWaitlistView: React.FunctionComponent = () => {
  return (
    <Card>
      <CardContent>
        <Gv>Come back later to start your integration.</Gv>
      </CardContent>
    </Card>
  )
}
