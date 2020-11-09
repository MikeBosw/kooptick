import React, { useEffect, useRef, useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import {
  Collapse,
  Grow,
  IconButton,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Theme,
  Typography,
} from "@material-ui/core"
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

const INVALID_CHAR = /[^a-zA-Z_.+\-*/ 0-9]/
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
    const invalidChar = expression.match(INVALID_CHAR)
    if (invalidChar) {
      setFormulaError(`"${invalidChar[0]}" is not a valid character.`)
      return
    }
    try {
      const newNetIncome = bookingValuationCopy(valuation, { netIncome: { expression } })
      setEditText(newNetIncome.netIncome.expression)
    } catch (e) {
      const cause = e instanceof AlertError ? e.cause : e
      const err = `${cause.message}`.toLowerCase().trim()
      const toHumanFriendly = () => {
        if (err.startsWith("property name") || err.startsWith("no access")) {
          return "cannot have a dot (\".\") there"
        }
        const errUpToParens = err.substring(0, err.indexOf("(") < 0 ? undefined : err.indexOf("("))
        if (err.startsWith("syntax error in part")) {
          return `${errUpToParens
            .substring("syntax error in part".length)
            .trim()} is not a valid character`
        }
        if (errUpToParens.length !== err.length && err.toLowerCase().startsWith("value expected")) {
          const msgInsideParens = err.substring(errUpToParens.length + 1, err.length - 1)
          if (msgInsideParens.toLowerCase().startsWith("char")) {
            const charIndex = Number.parseInt(msgInsideParens.split(" ")[1]) - 1
            const wrongValue = expression[charIndex]
            if (charIndex === 0) {
              return `a formula cannot start with "${wrongValue}"`
            }
            return `cannot have a "${wrongValue}" there`
          }
        }
        return errUpToParens
          .replace("undefined symbol", "not defined:")
          .replace("value expected", "")
          .trim()
      }
      setFormulaError(`${toSentenceCase(toHumanFriendly())}.`)
    }
  }
  const reviseEditText = (expression: string) => {
    if (expression.match(INVALID_CHAR)) {
      return
    }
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
      <Collapse in={everFocusedOnValuation}>
        <Gv>
          <Typography color={"textSecondary"} variant={"body2"}>
            Available Variables
          </Typography>
          <Table cellSpacing={0}>
            <TableBody>
              <TableRow>
                <TableCell>revenue</TableCell>
                <TableCell>the payout amount before fees</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>airbnb_fee</TableCell>
                <TableCell>the Airbnb service fee, if any</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>cleaning_fee</TableCell>
                <TableCell>your default cleaning fee</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Gv>
      </Collapse>
    </Gv>
  )
}

export default BookingValuationView
