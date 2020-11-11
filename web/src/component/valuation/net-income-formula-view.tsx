import React, { useEffect, useRef, useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import { bookingValuationCopy } from "../../lib/invoice/booking-computation"
import { AlertError } from "../../lib/alerts/alerts"
import { toSentenceCase } from "../../lib/text/text"
import {
  Card,
  CardContent,
  Collapse,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Theme,
} from "@material-ui/core"
import Gv from "../grid/gv"
import CardDescription from "./card-description"
import Gh from "../grid/gh"
import { Clear, Done, Edit, Undo } from "@material-ui/icons"
import { makeStyles } from "@material-ui/core/styles"
import stylez from "../../styles/Common.module.css"
import ContainedIconButton from "./contained-icon-button"

const useStyles = makeStyles((theme: Theme) => ({
  valuationEditorCardContent: {
    paddingBottom: theme.spacing(),
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },

  valuationTextField: {
    width: theme.spacing() * 40,
    marginBottom: 0,
  },
  textField: {
    marginTop: theme.spacing(),
    marginBottom: theme.spacing() * 2,
  },
  textInput: {
    fontSize: "0.925rem",
  },
  textInputReadOnly: {
    color: theme.palette.text.primary,
    fontSize: "0.925rem",
  },

  noMarginBottom: {
    marginBottom: 0,
  },

  valuationButtons: {
    marginBottom: theme.spacing() * 2,
  },
  saveButton: {
    color: theme.palette.secondary.dark,
  },
  undoButton: {
    background: "rgb(50, 50, 50)",
    color: "white",
    "&:hover": {
      background: "black",
      color: "white",
    },
  },
}))

type Focusable = { focus: () => void; blur: () => void }

const INVALID_FORMULA_CHAR = /[^a-zA-Z_.+\-*/ 0-9]/

const NetIncomeFormulaView: React.FunctionComponent<{ valuation: BookingValuation }> = ({
  valuation,
}) => {
  const classes = useStyles()
  const [editText, setEditText] = useState(valuation.netIncome.expression)
  const [formulaError, setFormulaError] = useState("")
  const [valuationAttention, setValuationAttention] = useState<"focus" | "blur">("blur")
  const [isEditing, setIsEditing] = useState(false)
  const valuationTextFieldRef = useRef(null)
  const canSave = !formulaError
  const canRevert = editText !== valuation.netIncome.expression
  const valuationHelperTextFn = () => {
    if (formulaError) {
      return formulaError
    }
    if (valuationAttention !== "focus") {
      return " "
    }
    return "You can use the terms below, as well as numbers."
  }
  const editNetIncome = () => {
    (valuationTextFieldRef.current as Focusable | null)?.focus()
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
      setIsEditing(false)
      ;(valuationTextFieldRef.current as Focusable | null)?.blur()
    } catch (e) {
      (valuationTextFieldRef.current as Focusable | null)?.focus()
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
        if (
          errUpToParens.length !== err.length &&
          (err.toLowerCase().startsWith("value expected") ||
            err.toLowerCase().startsWith("unexpected operator"))
        ) {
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
        if (errUpToParens.toLowerCase().startsWith("unexpected part")) {
          const wrongValue = errUpToParens
            .substring(0, err.length - 1)
            .toLowerCase()
            .replace("unexpected part", "")
          return `cannot have a ${wrongValue} there`
        }
        return errUpToParens
          .replace("undefined symbol", "there's no such variable:")
          .replace("value expected", "")
          .replace("unexpected end of expression", "a formula cannot end that way")
          .trim()
      }
      setFormulaError(`${toSentenceCase(toHumanFriendly())}.`)
    }
  }
  const reviseEditText = (expression: string) => {
    if (expression.match(INVALID_FORMULA_CHAR)) {
      return
    }
    if (expression.trim() !== editText.trim()) {
      setFormulaError("")
    }
    setEditText(expression.toLowerCase())
  }
  const onValuationAttention = (attention: "focus" | "blur") => {
    setValuationAttention(attention)
    if (attention === "focus") {
      setIsEditing(true)
    }
  }

  return (
    <Card variant={"outlined"}>
      <Gv>
        <CardDescription>
          How is the income calculated for a <b>typical</b> booking?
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
                  onBlur: () => onValuationAttention("blur"),
                  onFocus: () => onValuationAttention("focus"),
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
                <ContainedIconButton
                  color={"secondary"}
                  disabled={isEditing && !canSave}
                  onClick={isEditing ? () => saveNetIncome(editText) : editNetIncome}
                >
                  {isEditing ? <Done fontSize={"small"} /> : <Edit fontSize={"small"} />}
                </ContainedIconButton>
                &nbsp;
                <ContainedIconButton
                  color={"default"}
                  className={classes.undoButton}
                  disabled={!isEditing}
                  onClick={() => {
                    reviseEditText(valuation.netIncome.expression)
                    setIsEditing(false)
                  }}
                >
                  <Clear fontSize={"small"} />
                </ContainedIconButton>
              </div>
            </Gh>
            {/* TODO: this should be a popover overlay widget just like the date selection widget */}
            <Collapse in={isEditing}>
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
                      <TableCell className={stylez.noBorderBottom}>revenue</TableCell>
                      <TableCell className={stylez.noBorderBottom}>
                        the payout amount before fees
                      </TableCell>
                    </TableRow>
                    {valuation.namedFees.map((f) => {
                      return (
                        <TableRow key={f.varName}>
                          <TableCell className={stylez.noBorderBottom}>{f.varName}</TableCell>
                          <TableCell className={stylez.noBorderBottom}>{f.description}</TableCell>
                        </TableRow>
                      )
                    })}
                    <TableRow>
                      <TableCell className={stylez.noBorderBottom}>*, /, +, or -</TableCell>
                      <TableCell className={stylez.noBorderBottom}>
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

export default NetIncomeFormulaView
