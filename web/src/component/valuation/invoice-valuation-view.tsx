import CardDescription from "../card-description"
import { Card, CardContent, Theme } from "@material-ui/core"
import Gh from "../grid/gh"
import React from "react"
import { InvoiceValuation } from "../../entity/invoice-valuation"

import { makeStyles } from "@material-ui/core/styles"
import TextFieldLikeLabel from "../text-field-like-label"
import Gv from "../grid/gv"

const useStyles = makeStyles((theme: Theme) => ({
  valuationTextField: {
    width: theme.spacing() * 40,
    marginBottom: 0,
  },
  noMarginBottom: {
    marginBottom: 0,
  },
  invoiceFormulaLabel: {
    width: theme.spacing() * 40,
  },
  textField: {
    marginTop: theme.spacing(),
    marginBottom: theme.spacing() * 2,
  },
  textInput: {
    fontSize: "0.875rem",
  },
  textInputReadOnly: {
    color: theme.palette.text.primary,
    fontSize: "0.875rem",
  },
  actions: {
    // for buttons to align with text field
    marginBottom: theme.spacing() * 2,
  },
}))

const InvoiceValuationView: React.FunctionComponent<{
  valuation: InvoiceValuation
  onBeginEdit?: () => void
}> = ({ valuation }) => {
  const classes = useStyles()
  const valuationHelperTextFn = () => {
    return " "
  }
  const titleClause =
    valuation.formula.direction === "disbursement" ? "you owe the client" : "the client owes you"
  return (
    <Gv>
      <Card variant={"outlined"}>
        <CardDescription>Here is the invoice formula when {titleClause}.</CardDescription>
        <CardContent>
          <Gh>
            <TextFieldLikeLabel
              className={`${classes.noMarginBottom} ${classes.invoiceFormulaLabel}`}
              label={`Invoice Amount (${valuation.formula.direction})`}
              value={valuation.formula.expression}
              helperText={valuationHelperTextFn()}
            />
          </Gh>
        </CardContent>
      </Card>
    </Gv>
  )
}

export default InvoiceValuationView
