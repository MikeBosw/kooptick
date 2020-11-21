import CardDescription from "./card-description"
import { Card, CardContent, Typography } from "@material-ui/core"
import Gh from "../grid/gh"
import React from "react"
import { InvoiceValuation } from "../../entity/invoice-valuation"

const InvoiceValuationView: React.FunctionComponent<{ valuation: InvoiceValuation }> = ({
  valuation,
}) => {
  return (
    <Card variant={"outlined"}>
      <CardDescription>Here is your default formula for invoices.</CardDescription>
      <CardContent>
        <Gh>
          <Typography variant={"body2"}>{valuation.formula.expression}</Typography>
        </Gh>
      </CardContent>
    </Card>
  )
}

export default InvoiceValuationView
