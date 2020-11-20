import CardDescription from "./card-description"
import { Card, CardContent, Typography } from "@material-ui/core"
import Gh from "../grid/gh"
import React from "react"
import { useEnsureDefaultInvoiceValuation } from "../../lib/data/invoice-valuation-ops"

const InvoiceValuationView: React.FunctionComponent = () => {
  const { defaultValuation } = useEnsureDefaultInvoiceValuation()
  if (!defaultValuation) {
    return <span />
  }
  return (
    <Card variant={"outlined"}>
      <CardDescription>Here is your default formula for invoices.</CardDescription>
      <CardContent>
        <Gh>
          <Typography variant={"body2"}>{defaultValuation.formula.expression}</Typography>
        </Gh>
      </CardContent>
    </Card>
  )
}

export default InvoiceValuationView
