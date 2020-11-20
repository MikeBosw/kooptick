import React, { useEffect, useRef, useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import { bookingValuationCopy } from "../../lib/invoice/booking-computation"
import { AlertError } from "../../lib/alerts/alerts"
import { toSentenceCase } from "../../lib/text/text"
import {
  Card,
  CardContent,
  Collapse,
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
import { makeStyles } from "@material-ui/core/styles"
import stylez from "../../styles/Common.module.css"
import DatumActionWidget from "./datum-action-widget"
import Focusable from "./focusable"
import { Motion, spring } from "react-motion"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import { useAlerts } from "../../lib/alerts/alerts-context"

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
  netIncomeActions: {
    // for buttons to align with text field
    marginBottom: theme.spacing() * 2,
  },
}))

const INVALID_FORMULA_CHAR = /[^a-zA-Z_.+\-*/ 0-9()]/

const parseMathError = (
  err: string,
  expression: string
): { badCharIndex: number | undefined; humanFriendlyError: string } => {
  let badCharIndex: number | undefined = undefined
  if (err.startsWith("property name") || err.startsWith("no access")) {
    return { badCharIndex, humanFriendlyError: "cannot have a dot (\".\") there" }
  }
  const errUpToParens = err.substring(0, err.indexOf("(") < 0 ? undefined : err.indexOf("("))
  if (err.startsWith("syntax error in part")) {
    return {
      badCharIndex,
      humanFriendlyError: `${errUpToParens
        .substring("syntax error in part".length)
        .trim()} is not a valid character`,
    }
  }
  if (errUpToParens.length !== err.length) {
    const msgInsideParens = err.substring(errUpToParens.length + 1, err.length - 1)
    if (msgInsideParens.toLowerCase().startsWith("char")) {
      badCharIndex = Number.parseInt(msgInsideParens.split(" ")[1]) - 1
      const wrongValue = expression[badCharIndex]
      if (
        err.toLowerCase().startsWith("value expected") ||
        err.toLowerCase().startsWith("unexpected operator")
      ) {
        if (badCharIndex === 0) {
          return {
            badCharIndex,
            humanFriendlyError: `a formula cannot start with "${wrongValue}"`,
          }
        }
        return { badCharIndex, humanFriendlyError: `cannot have a "${wrongValue}" there` }
      }
    }
  }
  if (errUpToParens.toLowerCase().startsWith("unexpected part")) {
    const wrongValue = errUpToParens
      .substring(0, err.length - 1)
      .toLowerCase()
      .replace("unexpected part", "")
    return { badCharIndex, humanFriendlyError: `cannot have a ${wrongValue} there` }
  }
  return {
    badCharIndex,
    humanFriendlyError: errUpToParens
      .replace("undefined symbol", "there's no such variable:")
      .replace("value expected", "")
      .replace("unexpected end of expression", "a formula cannot end that way")
      .trim(),
  }
}

const NetIncomeFormulaView: React.FunctionComponent<{
  valuation: BookingValuation
  closing: boolean
  highlight: boolean
  setHighlight: (highlight: boolean) => void
  onBeginEdit: () => void
}> = ({ valuation, closing, highlight, setHighlight, onBeginEdit }) => {
  const classes = useStyles()
  const [editText, setEditText] = useState(valuation.netIncome.expression)
  const [formulaError, setFormulaError] = useState("")
  const [valuationAttention, setValuationAttention] = useState<"focus" | "blur">("blur")
  const [isEditing, setIsEditing] = useState(false)
  const valuationTextFieldRef = useRef(null)
  const [unhighlightReady, setUnhighlightReady] = useState(false)
  const updateValuation = useUpdateBookingValuation()
  const { alerter } = useAlerts()
  useEffect(() => {
    if (!highlight || !unhighlightReady) {
      return
    }
    const timer = setTimeout(() => {
      setHighlight(false)
    }, 10000)
    return () => clearTimeout(timer)
  })
  useEffect(() => {
    if (!closing) {
      return
    }
    setIsEditing(false)
    setEditText(valuation.netIncome.expression)
  }, [closing])

  const valuationHelperTextFn = (highlightAnimationAmt: number) => {
    if (formulaError) {
      return formulaError
    }
    if (valuationAttention !== "focus") {
      if (highlightAnimationAmt) {
        const secondHalf = Math.max(0, highlightAnimationAmt - 0.6) * 2.5
        const msg = "You can edit your Net Income Formula here.            "
        return msg.substring(0, Math.round(msg.length * secondHalf)) || " "
      }
      return " "
    }
    return "You can use the terms below, as well as numbers."
  }
  const editNetIncome = () => {
    (valuationTextFieldRef.current as Focusable | null)?.focus()
  }
  const saveNetIncome = (expression: string) => {
    const invalidChar = expression.match(INVALID_FORMULA_CHAR)
    const textFieldRef = valuationTextFieldRef.current as Focusable | null
    if (invalidChar) {
      setFormulaError(`"${invalidChar[0]}" is not a valid character.`)
      return
    }
    let newValuation: BookingValuation
    try {
      newValuation = bookingValuationCopy(valuation, { netIncome: { expression } })
    } catch (e) {
      textFieldRef?.focus()
      const error = `${(e instanceof AlertError ? e.cause : e).message}`.toLowerCase().trim()
      const { badCharIndex, humanFriendlyError } = parseMathError(error, expression)
      if (badCharIndex !== undefined) {
        textFieldRef?.setSelectionRange(badCharIndex, badCharIndex)
      }
      setFormulaError(`${toSentenceCase(humanFriendlyError)}.`)
      return
    }
    setEditText(newValuation.netIncome.expression)
    updateValuation(newValuation)
      .then(() => {
        setIsEditing(false)
        textFieldRef?.blur()
      })
      .catch((e) => {
        alerter.tellKooptian(
          e instanceof AlertError
            ? toSentenceCase(e.message)
            : "Oh no! An error occurred.\nPlease try again in a minute."
        )
      })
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
      if (!isEditing) {
        onBeginEdit()
      }
      setIsEditing(true)
      setHighlight(false)
    }
  }

  return (
    <Motion
      defaultStyle={{ h: highlight ? 0 : 1 }}
      style={{ h: spring(highlight ? 1 : 0, { stiffness: highlight ? 5 : 50, damping: 10 }) }}
      onRest={() => {
        setUnhighlightReady(true)
      }}
    >
      {(s) => (
        <Card
          variant={s.h > 0 ? "elevation" : "outlined"}
          elevation={Math.max(Math.round(s.h * 10), 0)}
          style={{
            border: `1px solid rgba(${Math.max(0, s.h) * 255}, 0, 0, ${Math.max(0.12, s.h)})`,
          }}
        >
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
                      onKeyPress: (e) => {
                        if (e.key !== "Enter") {
                          return
                        }
                        e.preventDefault()
                        saveNetIncome(editText)
                      },
                    }}
                    InputProps={{
                      onBlur: () => onValuationAttention("blur"),
                      onFocus: () => onValuationAttention("focus"),
                    }}
                    label={"Net Income Formula"}
                    value={isEditing ? editText : valuation.netIncome.expression}
                    variant={"outlined"}
                    className={`${classes.valuationTextField} ${classes.textField} ${classes.noMarginBottom}`}
                    inputRef={valuationTextFieldRef}
                    onChange={(e) => {
                      reviseEditText(e.target.value)
                    }}
                    multiline={true}
                    helperText={valuationHelperTextFn(s.h)}
                    FormHelperTextProps={{}}
                    error={!!formulaError}
                  />
                  <div className={classes.netIncomeActions}>
                    <DatumActionWidget
                      isEditing={isEditing}
                      erroneous={!!formulaError}
                      onBeginToEdit={editNetIncome}
                      onSave={() => saveNetIncome(editText)}
                      onCancel={() => {
                        reviseEditText(valuation.netIncome.expression)
                        setIsEditing(false)
                      }}
                    />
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
                            <TableRow key={f.getId()}>
                              <TableCell className={stylez.noBorderBottom}>{f.getId()}</TableCell>
                              <TableCell className={stylez.noBorderBottom}>
                                {f.description || f.displayName}
                              </TableCell>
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
      )}
    </Motion>
  )
}

export default NetIncomeFormulaView
