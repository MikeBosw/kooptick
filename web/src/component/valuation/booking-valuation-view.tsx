import React, { useEffect, useRef, useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import {
  Card,
  CardContent,
  CardHeader,
  Collapse,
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
  incomeAvailableVariables: {
    marginBottom: theme.spacing(),
  },
  incomeAvailableVariablesPadding: {
    paddingTop: theme.spacing(),
    paddingBottom: 0,
    "&:last-child": {
      paddingTop: theme.spacing(),
      paddingBottom: 0,
    },
  },
  valuationEditorCard: {},
  valuationEditorCardContent: {
    paddingBottom: theme.spacing(),
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },
  cardHeaderContrasting: {
    paddingTop: theme.spacing(),
    paddingLeft: theme.spacing() * 1.5,
    paddingRight: theme.spacing() * 1.5,
    paddingBottom: theme.spacing(),
    background: "white",
    borderBottom: "solid 1px rgba(0, 0, 0, 0.06)",
  },
  cardHeaderContrastingText: {
    color: theme.palette.getContrastText(theme.palette.secondary.light),
  },
}))

type Focusable = { focus: () => void }

const INVALID_FORMULA_CHAR = /[^a-zA-Z_.+\-*/ 0-9]/

const CardDescription: React.FunctionComponent<{ children: string | string[] }> = ({
  children,
}) => {
  const classes = useStyles()
  return (
    <div className={classes.cardHeaderContrasting}>
      <Gh>
        <Typography className={classes.cardHeaderContrastingText}>{children}</Typography>
      </Gh>
    </div>
  )
}

const NetIncomeFormulaView: React.FunctionComponent<{ valuation: BookingValuation }> = ({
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
    if (valuationAttention !== "focus") {
      return " "
    }
    return "Hint: below are all the terms you can use."
  }
  const saveNetIncome = (expression: string) => {
    const invalidChar = expression.match(INVALID_FORMULA_CHAR)
    try {
      if (invalidChar) {
        setFormulaError(`"${invalidChar[0]}" is not a valid character.`)
        return
      }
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
          .replace("undefined symbol", "there's no such variable:")
          .replace("value expected", "")
          .trim()
      }
      setFormulaError(`${toSentenceCase(toHumanFriendly())}.`)
    } finally {
      (valuationTextFieldRef.current as Focusable | null)?.focus()
    }
  }
  const reviseEditText = (expression: string) => {
    try {
      if (expression.match(INVALID_FORMULA_CHAR)) {
        return
      }
      if (expression.trim() !== editText.trim()) {
        setFormulaError("")
      }
      setEditText(expression.toLowerCase())
    } finally {
      (valuationTextFieldRef.current as Focusable | null)?.focus()
    }
  }

  return (
    <Card className={classes.valuationEditorCard} variant={"outlined"}>
      <Gv>
        <CardDescription>
          Here is how each booking{"'"}s net income will be calculated.
        </CardDescription>
        <CardContent className={classes.valuationEditorCardContent}>
          <Gv>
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
            {/* TODO: this should be a popover overlay widget just like the date selection widget */}
            <Collapse in={everFocusedOnValuation}>
              <Gv>
                <Table size={"small"} cellSpacing={0}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Term</TableCell>
                      <TableCell>Meaning</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell className={classes.noBorderBottom}>revenue</TableCell>
                      <TableCell className={classes.noBorderBottom}>
                        the payout amount before fees
                      </TableCell>
                    </TableRow>
                    {valuation.namedFees.map((f) => {
                      return (
                        <TableRow key={f.varName}>
                          <TableCell className={classes.noBorderBottom}>{f.varName}</TableCell>
                          <TableCell className={classes.noBorderBottom}>{f.description}</TableCell>
                        </TableRow>
                      )
                    })}
                    <TableRow>
                      <TableCell className={classes.noBorderBottom}>*, /, +, or -</TableCell>
                      <TableCell className={classes.noBorderBottom}>
                        multiply, divide, add, or subtract
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Gv>
            </Collapse>
          </Gv>
        </CardContent>
      </Gv>
    </Card>
  )
}

const NamedFeeView: React.FunctionComponent<{ valuation: BookingValuation }> = ({ valuation }) => {
  const classes = useStyles()
  return (
    <Card variant={"outlined"}>
      <CardContent>
        {valuation.namedFees
          .filter((n) => n.kind === "fee-kooptian")
          .map((f) => {
            if (f.kind !== "fee-kooptian") {
              return
            }
            return (
              <Gh left key={f.varName}>
                <TextField
                  className={classes.textField}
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
      </CardContent>
    </Card>
  )
}

const BookingValuationView: React.FunctionComponent<{ valuation: BookingValuation }> = ({
  valuation,
}) => {
  const classes = useStyles()
  return (
    <Gv>
      <NetIncomeFormulaView valuation={valuation} />
      <NamedFeeView valuation={valuation} />
    </Gv>
  )
}

export default BookingValuationView
