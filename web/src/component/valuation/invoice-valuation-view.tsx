import CardDescription from "./card-description"
import { Card, CardContent, FormHelperText, TextField, Theme } from "@material-ui/core"
import Gh from "../grid/gh"
import React, { useRef, useState } from "react"
import { InvoiceValuation, InvoiceValuationFormula } from "../../entity/invoice-valuation"

import { makeStyles } from "@material-ui/core/styles"
import Focusable from "./focusable"
import { FORBIDDEN_FORMULA_CHAR } from "../../lib/math/maths"
import DatumActionWidget from "./datum-action-widget"
import Gv from "../grid/gv"

const useStyles = makeStyles((theme: Theme) => ({
  valuationTextField: {
    width: theme.spacing() * 40,
    marginBottom: 0,
  },
  noMarginBottom: {
    marginBottom: 0,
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
}> = ({ valuation, onBeginEdit }) => {
  const classes = useStyles()
  const [text, setText] = useState(valuation.formula.expression)
  const [isEditing, setIsEditing] = useState(false)
  const [formula, setFormula] = useState<InvoiceValuationFormula>()
  const [formulaError, setFormulaError] = useState()
  const valuationTextFieldRef = useRef<Focusable>()
  const saveFormula = (expression: string) => {
    setFormula({ ...valuation.formula, expression })
  }
  const saveText = (expression: string) => {
    if (expression.match(FORBIDDEN_FORMULA_CHAR)) {
      return
    }
    setText(expression)
  }
  const valuationHelperTextFn = () => {
    return " "
  }
  const onValuationAttention = (attention: "focus" | "blur") => {
    if (attention === "focus") {
      if (!isEditing) {
        onBeginEdit && onBeginEdit()
      }
      setIsEditing(true)
    }
  }
  const directionText = valuation.formula.direction === "payout" ? "Owed to Client" : "Client Owes"
  return (
    <Card variant={"outlined"}>
      <CardDescription>Here is your default formula for invoices.</CardDescription>
      <CardContent>
        <Gh>
          <TextField
            size={"small"}
            inputProps={{
              className: classes.textInput,
              onKeyPress: (e) => {
                if (e.key !== "Enter") {
                  return
                }
                e.preventDefault()
                saveFormula(text)
              },
            }}
            InputProps={{
              onBlur: () => onValuationAttention("blur"),
              onFocus: () => onValuationAttention("focus"),
            }}
            label={`Invoice Amount (${directionText})`}
            value={isEditing ? text : valuation.formula.expression}
            variant={"outlined"}
            className={`${classes.valuationTextField} ${classes.textField} ${classes.noMarginBottom}`}
            inputRef={valuationTextFieldRef}
            onChange={(e) => {
              saveText(e.target.value)
            }}
            multiline={true}
            helperText={valuationHelperTextFn()}
            FormHelperTextProps={{}}
            error={!!formulaError}
          />
          <div>
            <Gv>
              <DatumActionWidget
                isEditing={isEditing}
                erroneous={!!formulaError}
                onBeginToEdit={() => {
                  (valuationTextFieldRef.current as Focusable | null)?.focus()
                }}
                onSave={() => saveFormula(text)}
                onCancel={() => {
                  saveText(valuation.formula.expression)
                  setIsEditing(false)
                }}
              />
              <FormHelperText>{" " /* keeps the buttons aligned with the text */}</FormHelperText>
            </Gv>
          </div>
        </Gh>
      </CardContent>
    </Card>
  )
}

export default InvoiceValuationView
