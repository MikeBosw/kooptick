import CardDescription from "./card-description"
import { Card, CardContent, Typography } from "@material-ui/core"
import Gh from "../grid/gh"
import React from "react"

const InvoiceValuationView: React.FunctionComponent = () => {
  return (
    <Card variant={"outlined"}>
      <CardDescription>Here is your default formula for invoices.</CardDescription>
      <CardContent>
        <Gh>
          <Typography>Nothing to see here yet. La la la.</Typography>
        </Gh>
      </CardContent>
    </Card>
  )
}

export default InvoiceValuationView
