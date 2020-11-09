import React, { useEffect, useRef, useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import { Grow, IconButton, InputAdornment, TextField, Theme } from "@material-ui/core"
import Gh from "../grid/gh"
import Gv from "../grid/gv"

import { makeStyles } from "@material-ui/core/styles"
import { Done, Undo } from "@material-ui/icons"
import { bookingValuationCopy } from "../../lib/invoice/booking-computation"
import { AlertError } from "../../lib/alerts/alerts"
import { toSentenceCase } from "../../lib/text/text"

const useStyles = makeStyles((theme: Theme) => ({
  noPadding: {
    padding: theme.spacing(),
  },
  noBorderBottom: {
    borderBottom: "none",
    "&&&:before": {
      borderBottom: "none",
    },
    "&&:before": {
      borderBottom: "none",
    },
    "&:before": {
      borderBottom: "none",
    },
    "&&&::before": {
      borderBottom: "none",
    },
    "&&::before": {
      borderBottom: "none",
    },
    "&::before": {
      borderBottom: "none",
    },
  },
  textField: {
    marginTop: theme.spacing(),
    marginBottom: theme.spacing() * 2,
  },
  noMarginBottom: {
    marginBottom: 0,
  },
  valuationTextField: {
    width: theme.spacing() * 40,
    marginBottom: 0,
  },
  valuationButtons: {
    marginBottom: theme.spacing() * 2,
  },
  textInputReadOnly: {
    color: theme.palette.text.primary,
    fontSize: "0.925rem",
  },
  textInput: {
    fontSize: "0.925rem",
  },
  saveButton: {
    color: theme.palette.secondary.dark,
  },
  undoButton: {
    color: theme.palette.primary.light,
  },
}))

const BookingValuationView: React.FunctionComponent<{ valuation: BookingValuation }> = ({
  valuation,
}) => {
  const classes = useStyles()
  const [editText, setEditText] = useState(valuation.netIncome.expression)
  const [formulaError, setFormulaError] = useState("")
  const [valuationAttention, setValuationAttention] = useState<"focus" | "blur">("blur")
  const [everFocusedOnValuation, setEverFocusedOnValuation] = useState(false)
  const valuationTextFieldRef = useRef(null)
  useEffect(() => {
    if (everFocusedOnValuation) {
      return
    }
    if (valuationAttention === "focus") {
      setEverFocusedOnValuation(true)
    }
  }, [everFocusedOnValuation, valuationAttention])
  const canSave = !formulaError && editText !== valuation.netIncome.expression.trim()
  const canRevert = editText !== valuation.netIncome.expression
  const valuationHelperTextFn = () => {
    if (formulaError) {
      return formulaError
    }
    if (!everFocusedOnValuation) {
      return " "
    }
    return "Hint: you can use arithmetic operators *, /, +, and -"
  }
  const saveNetIncome = (expression: string) => {
    const invalidChar = expression.match(/[^a-zA-Z_.+\-*/ 0-9]/)
    if (invalidChar) {
      setFormulaError(`"${invalidChar[0]}" is not a valid character`)
      return
    }
    try {
      const newNetIncome = bookingValuationCopy(valuation, { netIncome: { expression } })
      setEditText(newNetIncome.netIncome.expression)
    } catch (e) {
      const cause = e instanceof AlertError ? e.cause : e
      const msg = `${cause.message}`.toLowerCase().trim()
      const toHumanFriendly = () => {
        if (msg.startsWith("property name") || msg.startsWith("no access")) {
          return "cannot have a dot (\".\") there"
        }
        const msgUpToParens = msg.substring(0, msg.indexOf("(") < 0 ? undefined : msg.indexOf("("))
        if (msg.startsWith("syntax error in part")) {
          return `${msgUpToParens
            .substring("syntax error in part".length)
            .trim()} is not a valid character`
        }
        if (msgUpToParens.length !== msg.length && msg.toLowerCase().startsWith("value expected")) {
          const msgInsideParens = msg.substring(msgUpToParens.length + 1, msg.length - 1)
          if (msgInsideParens.toLowerCase().startsWith("char")) {
            const charIndex = Number.parseInt(msgInsideParens.split(" ")[1]) - 1
            const wrongValue = expression[charIndex]
            if (charIndex === 0) {
              return `a formula cannot start with "${wrongValue}"`
            }
            return `cannot have a "${wrongValue}" there`
          }
        }
        return msgUpToParens
          .replace("undefined symbol", "not defined:")
          .replace("value expected", "")
          .trim()
      }
      setFormulaError(`${toSentenceCase(toHumanFriendly())}.`)
    }
  }
  const reviseEditText = (expression: string) => {
    if (expression.trim() !== editText.trim()) {
      setFormulaError("")
    }
    setEditText(expression.toLowerCase())
  }

  return (
    <Gv>
      {valuation.namedFees
        .filter((n) => n.kind === "fee-kooptian")
        .map((f, i) => {
          if (f.kind !== "fee-kooptian") {
            return
          }
          return (
            <Gh left key={f.varName}>
              <TextField
                className={classes.textField}
                autoFocus={i === 0}
                size={"small"}
                label={f.displayName}
                variant={"outlined"}
                value={f.expression}
                multiline
                inputProps={{
                  className: classes.textInput,
                }}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
              />
            </Gh>
          )
        })}
      <Grow>
        <Gh>
          <TextField
            size={"small"}
            inputProps={{
              className: classes.textInput,
            }}
            InputProps={{
              onBlur: () => setValuationAttention("blur"),
              onFocus: () => setValuationAttention("focus"),
            }}
            label={"Net Income Formula"}
            value={editText}
            variant={"outlined"}
            className={`${classes.valuationTextField} ${classes.textField} ${classes.noMarginBottom}`}
            inputRef={valuationTextFieldRef}
            onChange={(e) => {
              reviseEditText(e.target.value)
            }}
            multiline={true}
            helperText={valuationHelperTextFn()}
            FormHelperTextProps={{}}
            error={!!formulaError}
          />
          <div className={classes.valuationButtons}>
            <IconButton
              className={classes.saveButton}
              size={"small"}
              disabled={!canSave}
              onClick={() => saveNetIncome(editText)}
            >
              <Done />
            </IconButton>
            <IconButton
              className={classes.undoButton}
              size={"small"}
              disabled={!canRevert}
              onClick={() => reviseEditText(valuation.netIncome.expression)}
            >
              <Undo />
            </IconButton>
          </div>
        </Gh>
      </Grow>
    </Gv>
  )
}

export default BookingValuationView
