import React, { useEffect, useRef, useState } from "react"
import BookingValuation, { BookingNamedFee, KooptianFee } from "../../entity/booking-valuation"
import { bookingValuationCopy, JUST_THE_RENT, PAYOUT } from "../../lib/invoice/booking-computation"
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
  Typography,
} from "@mui/material"
import Gv from "../grid/gv"
import CardDescription from "../card-description"
import Gh from "../grid/gh"
import { alpha } from "@mui/material/styles"
import makeStyles from "@mui/styles/makeStyles"
import stylez from "../../styles/Common.module.css"
import DatumActionWidget from "../datum-action-widget"
import Focusable from "../focusable"
import { Motion, spring } from "react-motion"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { FORBIDDEN_FORMULA_CHAR, parseMathError } from "../../lib/math/maths"
import TextFieldWithActions from "../text-field-with-actions/text-field-with-actions"
import { KtLink } from "../kt-link"

const useStyles = makeStyles((theme: Theme) => ({
  clientEarnsTitle: {
    paddingTop: theme.spacing(1),
  },
  valuationEditorCardContent: {
    paddingBottom: theme.spacing(),
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },
  valuationTextField: {
    width: theme.spacing(45),
    marginBottom: 0,
  },
  textField: {
    marginTop: theme.spacing(),
    marginBottom: theme.spacing(2),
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
    marginBottom: theme.spacing(0.75),
    marginLeft: theme.spacing(),
  },
  largeHelperTextDefault: {
    color: theme.palette.success.dark,
  },
  largeHelperTextInfo: {
    color: "#1976d2",
    fontWeight: "bold",
  },
  largeHelperTextContainer: { marginTop: theme.spacing() },
  feeDefinitionRow: {
    borderBottom: `1px solid ${alpha(theme.palette.primary.light, 0.2)}`,
  },
  editableTerm: {
    minWidth: "30em",
  },
}))

const NetIncomeFormulaView: React.FunctionComponent<{
  valuation: BookingValuation
  closing: boolean
  highlight: boolean
  setHighlight: (highlight: boolean) => void
  onboarding?: boolean
  onBeginEdit?: () => void
  advanced?: boolean
}> = ({ valuation, closing, highlight, setHighlight, onBeginEdit, advanced, onboarding }) => {
  const classes = useStyles()
  const [everDidAnything, setEverDidAnything] = useState(false)
  const [editText, setEditText] = useState(valuation.netIncome.expression)
  const [formulaError, setFormulaError] = useState("")
  const [valuationAttention, setValuationAttention] = useState<"focus" | "blur">("blur")
  const [isEditing, setIsEditing] = useState(false)
  const [showOnboardingHint, setShowOnboardingHint] = useState(false)
  const valuationTextFieldRef = useRef(null)
  const [unhighlightReady, setUnhighlightReady] = useState(false)
  const updateValuation = useUpdateBookingValuation()
  const { alerter } = useAlerts()
  useEffect(() => {
    if (!highlight || !unhighlightReady) {
      return
    }
    try {
      (valuationTextFieldRef.current as { scrollIntoView: () => void } | null)?.scrollIntoView()
    } catch (e) {
      // this is a visual aid that is not strictly necessary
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
    if (onboarding && showOnboardingHint) {
      return "If need be, you can edit this later on the Settings page."
    }
    if (formulaError) {
      return formulaError
    }
    if (valuationAttention !== "focus") {
      if (highlightAnimationAmt) {
        const secondHalf = Math.max(0, highlightAnimationAmt - 0.6) * 2.5
        const msg = "You can edit your Booking Income formula here.            "
        return msg.substring(0, Math.round(msg.length * secondHalf)) || " "
      }
      return " "
    }
    return "You can use the terms below, as well as numbers."
  }
  const editNetIncome = () => {
    (valuationTextFieldRef.current as Focusable | null)?.focus()
  }
  const saveFee = (fee: BookingNamedFee, expression: string) => {
    let newValuation: BookingValuation
    try {
      newValuation = bookingValuationCopy(valuation, {
        namedFees: valuation.namedFees.map((f) =>
          f.getId() === fee.getId() ? { ...fee, expression } : f
        ),
      })
    } catch (e) {
      const error = `${(e instanceof AlertError ? e.cause : (e as { message?: unknown }))?.message}`
        .toLowerCase()
        .trim()
      const { humanFriendlyError } = parseMathError(error, expression)
      throw new Error(humanFriendlyError)
    }
    updateValuation(newValuation)
      .then()
      .catch((error) => {
        console.error("failed to save valuation:", { error })
        throw new Error("unable to save. Please try again in a moment.")
      })
  }
  const saveClientNetIncome = (expression: string) => {
    setEverDidAnything(true)
    const invalidChar = expression.match(FORBIDDEN_FORMULA_CHAR)
    const textFieldRef = valuationTextFieldRef.current as Focusable | null
    if (invalidChar) {
      setFormulaError(`"${invalidChar[0]}" is not a valid character.`)
      return
    }
    let newValuation: BookingValuation
    try {
      newValuation = bookingValuationCopy(valuation, {
        netIncome: { expression, codeVersion: valuation.netIncome.codeVersion || 0 },
      })
    } catch (e) {
      textFieldRef?.focus()
      const error = `${(e instanceof AlertError ? e.cause : (e as { message?: unknown }))?.message}`
        .toLowerCase()
        .trim()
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
        if (!(e instanceof AlertError)) {
          console.error("error updating was:", e)
        }
        alerter.tellKooptian(
          e instanceof AlertError
            ? toSentenceCase(e.message)
            : "Oh no! An error occurred.\nPlease try again in a minute."
        )
      })
  }
  const reviseEditText = (expression: string) => {
    if (expression.match(FORBIDDEN_FORMULA_CHAR)) {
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
      if (onboarding) {
        setShowOnboardingHint(true)
        return
      }
      if (!isEditing) {
        onBeginEdit && onBeginEdit()
      }
      setIsEditing(true)
      setHighlight(false)
    } else {
      setShowOnboardingHint(false)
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
      {(s) => {
        const largeHelperText = !isEditing ? (
          <span />
        ) : onboarding ? (
          <span>
            If you would like guidance or a demo, please book a session{" "}
            <KtLink
              href={"https://calendly.com/kooptick/onboarding"}
              linkStyle={{ textDecoration: "underline" }}
              newTab
            >
              here
            </KtLink>{" "}
            or email help@kooptick.com.
          </span>
        ) : everDidAnything ? (
          <span />
        ) : (
          <span>
            If you would like guidance or a walkthrough, please book a session{" "}
            <KtLink
              href={"https://calendly.com/kooptick/onboarding"}
              linkStyle={{ textDecoration: "underline" }}
              newTab
            >
              here
            </KtLink>{" "}
            or email help@kooptick.com.
          </span>
        )
        const largeHelperTextClass = classes.largeHelperTextInfo
        return (
          <Card
            variant={s.h > 0 ? "elevation" : "outlined"}
            elevation={Math.max(Math.round(s.h * 10), 0)}
            style={{
              border: `1px solid rgba(${Math.max(0, s.h) * 255}, 0, 0, ${Math.max(0.12, s.h)})`,
            }}
          >
            <Gv>
              <CardDescription>
                {onboarding ? (
                  <Gv className={classes.clientEarnsTitle}>
                    <Gh>
                      Here is what the <b>client</b> earns for a typical booking.
                    </Gh>
                  </Gv>
                ) : (
                  <div className={classes.clientEarnsTitle}>
                    What does the <b>client</b> earn for a typical booking?
                  </div>
                )}
              </CardDescription>
              <CardContent className={classes.valuationEditorCardContent}>
                <Gv>
                  <div className={classes.largeHelperTextContainer}>
                    <Gh>
                      <Typography variant={"body2"} className={largeHelperTextClass}>
                        {largeHelperText || <span>&nbsp;</span>}
                      </Typography>
                    </Gh>
                  </div>
                  <span />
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
                          saveClientNetIncome(editText)
                        },
                      }}
                      InputProps={{
                        onBlur: () => onValuationAttention("blur"),
                        onFocus: () => onValuationAttention("focus"),
                      }}
                      label={"Booking Income (Client)"}
                      value={isEditing ? editText : valuation.netIncome.expression}
                      variant={"outlined"}
                      className={`${classes.valuationTextField} ${classes.textField} ${classes.noMarginBottom}`}
                      inputRef={valuationTextFieldRef}
                      onChange={(e) => {
                        !onboarding && reviseEditText(e.target.value)
                      }}
                      multiline={true}
                      helperText={valuationHelperTextFn(s.h)}
                      FormHelperTextProps={{}}
                      error={!!formulaError}
                    />
                    <div
                      className={classes.netIncomeActions}
                      style={{ display: onboarding ? "none" : undefined }}
                    >
                      <DatumActionWidget
                        isEditing={isEditing}
                        erroneous={!!formulaError}
                        onBeginToEdit={editNetIncome}
                        onSave={() => saveClientNetIncome(editText)}
                        onCancel={() => {
                          reviseEditText(valuation.netIncome.expression)
                          setIsEditing(false)
                        }}
                      />
                    </div>
                  </Gh>
                  {/* this should be a popover overlay widget just like the date selection widget */}
                  <Collapse in={isEditing}>
                    <Gv>
                      <Table size={"small"} cellSpacing={0}>
                        <TableHead>
                          <TableRow>
                            <TableCell>Term</TableCell>
                            <TableCell>Definition</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {!advanced && (
                            <TableRow className={classes.feeDefinitionRow}>
                              <TableCell
                                className={stylez.noBorderBottom}
                                style={{ verticalAlign: "top" }}
                              >
                                {PAYOUT}
                              </TableCell>
                              <TableCell
                                className={stylez.noBorderBottom}
                                style={{ verticalAlign: "top" }}
                              >
                                <Gv>
                                  {"What the platform paid out for this booking."}
                                  <Typography variant={"caption"}>
                                    {
                                      (
                                        valuation.namedFees.find(
                                          (f) => f.getId() === PAYOUT
                                        ) as KooptianFee
                                      ).expression
                                    }
                                  </Typography>
                                </Gv>
                              </TableCell>
                            </TableRow>
                          )}
                          {[...valuation.namedFees]
                            .filter((f) => advanced || !f.advanced)
                            .filter((f) => !f.omitFromIncomeExplanation)
                            .sortStable((a, b) => {
                              const a_i = valuation.netIncome.expression.indexOf(a.getId())
                              const b_i = valuation.netIncome.expression.indexOf(b.getId())
                              if (a_i === b_i) {
                                if (a.kind !== b.kind) {
                                  return a.kind.localeCompare(b.kind)
                                }
                                return a.getId().localeCompare(b.getId())
                              }
                              if (a_i === -1 || b_i === -1) {
                                return a_i >= 0 ? -1 : 1
                              }
                              return a_i < b_i ? -1 : 1
                            })
                            .map((f: BookingNamedFee) => {
                              return (
                                <TableRow key={f.getId()} className={classes.feeDefinitionRow}>
                                  <TableCell
                                    className={stylez.noBorderBottom}
                                    style={{ verticalAlign: "top" }}
                                  >
                                    {f.getId()}
                                  </TableCell>
                                  <TableCell
                                    className={stylez.noBorderBottom}
                                    style={{ width: "40em", verticalAlign: "top" }}
                                  >
                                    <Gv>
                                      {`${f.description || f.displayName}`}
                                      {f.kind === "fee-kooptian" &&
                                        f.expression.match(/[a-zA-Z]/) &&
                                        (f.uneditable ? (
                                          <Typography variant={"caption"}>
                                            {f.expression}
                                          </Typography>
                                        ) : (
                                          <TextFieldWithActions
                                            textFieldProps={{
                                              multiline: true,
                                              className: classes.editableTerm,
                                            }}
                                            context={f}
                                            defaultValue={f.expression}
                                            render={{
                                              allowInput: (s) => !s.match(FORBIDDEN_FORMULA_CHAR),
                                              renderingToValue: (s) => s,
                                              valueToRendering: (s) => s,
                                            }}
                                            onSave={async (valueUnrendered, fee) => {
                                              saveFee(fee, valueUnrendered)
                                            }}
                                            weeButtons
                                          />
                                        ))}
                                    </Gv>
                                  </TableCell>
                                </TableRow>
                              )
                            })}
                          {advanced && (
                            <TableRow>
                              <TableCell className={stylez.noBorderBottom}>
                                {JUST_THE_RENT}
                              </TableCell>
                              <TableCell className={stylez.noBorderBottom}>
                                cost of reservation <i>before</i> fees
                              </TableCell>
                            </TableRow>
                          )}
                          <TableRow>
                            <TableCell className={stylez.noBorderBottom}>*, /, +, or -</TableCell>
                            <TableCell className={stylez.noBorderBottom}>
                              Multiply, divide, add, or subtract.
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </Gv>
                  </Collapse>
                  <span />
                </Gv>
              </CardContent>
            </Gv>
          </Card>
        )
      }}
    </Motion>
  )
}

export default NetIncomeFormulaView
