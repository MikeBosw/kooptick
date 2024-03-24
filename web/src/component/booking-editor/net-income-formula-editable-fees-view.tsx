import React, { useRef, useState } from "react"
import BookingValuation, { BookingNamedFee } from "../../entity/booking-valuation"
import {
  bookingValuationCopy,
  getFeeCentsByName,
  getFeesForBookingEditor,
  getInMemoryCleaningFeeCents,
  getInMemoryManagementRate,
  JUST_THE_RENT,
  PAYOUT,
} from "../../lib/invoice/booking-computation"
import { AlertError } from "../../lib/alerts/alerts"
import {
  joinTheTruthy,
  NUMBER_WITH_HUNDREDTHS,
  rateToPercentage,
  rateToPercentageUnadorned,
  toSentenceCase,
} from "../../lib/text/text"
import {
  Collapse,
  FormControlLabel,
  Switch,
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
import makeStyles from "@mui/styles/makeStyles"
import stylez from "../../styles/Common.module.css"
import DatumActionWidget from "../datum-action-widget"
import Focusable from "../focusable"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { FORBIDDEN_FORMULA_CHAR, parseMathError } from "../../lib/math/maths"
import BookingComposite from "../../entity/booking-composite"
import { centsToMoneyString, centsToMoneyStringUnadorned } from "../../lib/money/money"
import TextFieldLikeLabel from "../text-field-like-label"
import { SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../lib/data/kooptian-ops"
import ContainedIconButton from "../contained-icon-button"
import { ClearAll } from "@mui/icons-material"
import { useDefaultInvoiceCurrency } from "../../lib/data/i18n-ops"

const useStyles = makeStyles((theme: Theme) => ({
  smallText: {
    fontSize: theme.typography.body2.fontSize,
  },
  blackIconButton: {
    backgroundColor: theme.palette.common.black,
    height: "28px",
  },
  smallTableCell: {
    padding: "5px 8px 5px 8px",
    verticalAlign: "top",
  },
  smallTableCellLeft: {
    paddingLeft: "16px",
    paddingTop: "23px",
  },
  smallTableCellMid: {
    paddingTop: "23px",
  },
  weeText: {
    fontSize: theme.typography.caption.fontSize,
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
  defaultCursorAlways: {
    cursor: "default",
    "& div": {
      cursor: "default",
    },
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
    marginLeft: theme.spacing(0.75),
  },
  feeTable: {
    maxWidth: "80vw",
  },
}))

const NetIncomeFormulaEditableFeesView: React.FunctionComponent<{
  booking: BookingComposite
  onSave: (booking: BookingComposite) => Promise<void>
  advanced?: boolean
}> = ({ booking, advanced, onSave }) => {
  const classes = useStyles()
  const { valuation, context } = booking
  const [editText, setEditText] = useState(valuation.netIncome.expression)
  const [formulaError, setFormulaError] = useState("")
  const [, setValuationAttention] = useState<"focus" | "blur">("blur")
  const [isEditingIncome, setIsEditingIncome] = useState(false)
  const [feeBeingEdited, setFeeBeingEdited] = useState<string | undefined>()
  const [valueOfFeeBeingEdited, setValueOfFeeBeingEdited] = useState<string>("")
  const [isUpdating, setIsUpdating] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const valuationTextFieldRef = useRef(null)
  const updateValuation = useUpdateBookingValuation()
  const { alerter } = useAlerts()
  const updatePrefs = useUpdateKooptianPrefs()
  const { data: prefs } = useKooptianPrefs()
  const { data: currency } = useDefaultInvoiceCurrency()

  if (!prefs || !currency) {
    return <span />
  }
  const valuationHelperTextFn = () => {
    if (formulaError) {
      return formulaError
    }
    if (!isEditingIncome) {
      return " "
    }
    return "You can use the terms below, as well as numbers."
  }
  const editNetIncome = () => {
    (valuationTextFieldRef.current as Focusable | null)?.focus()
  }
  const onFeeValueChange = (value: string) => {
    if (!value.match(NUMBER_WITH_HUNDREDTHS)) {
      return
    }
    console.log(`changed fee "${feeBeingEdited}" to ${value}`)
    setValueOfFeeBeingEdited(value)
  }
  const onSaveFee = (feeId = feeBeingEdited, overrideValue = valueOfFeeBeingEdited) => {
    const fee = valuation.namedFees.find((f) => f.getId() === feeId)
    if (!fee) {
      console.log(`cannot save fee ${feeId} because it does not exist`)
      return
    }
    if (overrideValue === "") {
      console.log(`resetting ${feeId}`)
    } else {
      console.log(`setting ${feeId} to ${overrideValue}`)
    }
    let value: undefined | number
    if (overrideValue !== "") {
      const dollarsOrPct = Number(overrideValue)
      if (isNaN(dollarsOrPct)) {
        throw new AlertError(
          "Fee adjustments must be numeric values.",
          `Fee was: ${fee.getId()}, value was: ${overrideValue}`
        )
      }
      const matchingFeeScale = dollarsOrPct * (fee.valueFormat === "dollar" ? 100 : 1)
      if (valuation.computeFeeCents(fee.getId(), booking, context) === matchingFeeScale) {
        setFeeBeingEdited(undefined)
        return
      }
      value = dollarsOrPct / (fee.valueFormat === "dollar" ? 1 : 100)
    }
    const newValuation = valuation.withFeeOverride(fee, { value })
    setIsUpdating(true)
    const doPersist = async () => {
      const managementRate = getInMemoryManagementRate(newValuation)
      const cleaningFeeCents = getInMemoryCleaningFeeCents(newValuation)
      await updatePrefs({
        ...prefs,
        clients: { managementRate },
        realties: {
          cleaningFeeCents,
        },
      })
      await updateValuation(newValuation)
      await onSave({ ...booking, valuation: newValuation })
    }
    doPersist()
      .then(() => {
        setFeeBeingEdited(undefined)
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
      .finally(() => setIsUpdating(false))
  }
  const saveRevenue = (expression: string) => {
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
    const doPersist = async () => {
      await updateValuation(newValuation)
      await onSave({ ...booking, valuation: newValuation })
    }
    doPersist()
      .then(() => {
        setIsEditingIncome(false)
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
      setIsEditingIncome(true)
    }
  }
  const beginToEditFee = (feeId: string, valueFormat: "dollar" | "percentage") => {
    if (feeBeingEdited === feeId) {
      return
    }
    const fee = valuation.computeFeeCents(feeId, booking, context) || 0
    setValueOfFeeBeingEdited(
      valueFormat === "dollar"
        ? centsToMoneyStringUnadorned(currency, fee)
        : rateToPercentageUnadorned(fee / 100)
    )
    setFeeBeingEdited(feeId)
  }
  const toggleShowAdvanced = () => {
    setShowAdvanced(!showAdvanced)
  }
  const valuationCursorClass = isUpdating || isEditingIncome ? "" : classes.defaultCursorAlways
  const payout = getFeesForBookingEditor(valuation, true).find((f) => f.getId() === PAYOUT)
  const payoutExpression =
    payout?.kind === "fee-kooptian" ? payout.expression : "What the platform paid out."

  const incomeCents = valuation.computeIncomeCents(booking, context)
  const feeCentsByName = getFeeCentsByName(valuation, booking)
  return (
    <Gv>
      <div />
      <CardDescription
        style={{ border: "solid 1px rgb(0, 0, 0, 0.09)", background: "rgb(0,0,0,0.06)" }}
        underBorder={false}
      >
        Client {incomeCents < 0 ? "Gets" : "Owes"}: {centsToMoneyString(currency, incomeCents)}
      </CardDescription>
      <div />
      <Gh>
        <TextField
          size={"small"}
          inputProps={{
            className: joinTheTruthy([classes.textInput, valuationCursorClass]),
            onKeyPress: (e) => {
              if (e.key !== "Enter") {
                return
              }
              e.preventDefault()
              saveRevenue(editText)
            },
          }}
          InputProps={{
            onBlur: () => onValuationAttention("blur"),
            onFocus: () => onValuationAttention("focus"),
          }}
          label={"Amount Owed to Client"}
          value={isEditingIncome ? editText : valuation.netIncome.expression}
          variant={"outlined"}
          className={joinTheTruthy([
            classes.valuationTextField,
            classes.textField,
            classes.noMarginBottom,
            valuationCursorClass,
          ])}
          inputRef={valuationTextFieldRef}
          onChange={(e) => {
            reviseEditText(e.target.value)
          }}
          multiline={true}
          helperText={valuationHelperTextFn()}
          FormHelperTextProps={{}}
          error={!!formulaError}
          disabled={isUpdating}
        />
        <div className={classes.netIncomeActions}>
          <DatumActionWidget
            style={isUpdating || isEditingIncome ? {} : { visibility: "hidden" }}
            disabled={isUpdating}
            isEditing={isEditingIncome}
            erroneous={!!formulaError}
            onBeginToEdit={editNetIncome}
            onSave={() => saveRevenue(editText)}
            onCancel={() => {
              reviseEditText(valuation.netIncome.expression)
              setIsEditingIncome(false)
            }}
          />
        </div>
      </Gh>
      <div />
      <CardDescription
        style={{ border: "solid 1px rgb(0, 0, 0, 0.09)", background: "rgb(0,0,0,0.06)" }}
        underBorder={false}
      >
        Revenue and Fees
      </CardDescription>
      <div />
      <Gv>
        <Gh>
          <Table size={"small"} cellSpacing={0} className={classes.feeTable}>
            <TableHead>
              <TableRow>
                <TableCell>Revenue/Fee/Rate</TableCell>
                <TableCell>Original Amount</TableCell>
                <TableCell>Adjusted Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!advanced && (
                <TableRow>
                  <TableCell
                    className={`${stylez.noBorderBottom} ${classes.smallText} ${classes.smallTableCell} ${classes.smallTableCellLeft}`}
                  >
                    <Gv>
                      {PAYOUT}
                      <Typography variant={"caption"}>{payoutExpression}</Typography>
                    </Gv>
                  </TableCell>
                  <TableCell
                    className={`${stylez.noBorderBottom} ${classes.weeText} ${classes.smallTableCell} ${classes.smallTableCellMid}`}
                  >
                    <Gh>
                      {centsToMoneyString(
                        currency,
                        valuation.computeFeeCentsNoOverride(PAYOUT, booking, context) || 0
                      )}
                    </Gh>
                  </TableCell>
                  <TableCell
                    align={"right"}
                    className={`${stylez.noBorderBottom} ${classes.smallText} ${classes.smallTableCell}`}
                    style={{ minWidth: "20em" }}
                  >
                    <Gh left>
                      <TextFieldLikeLabel
                        weeText
                        editable
                        numeric
                        adornWithCurrency
                        disabled={isUpdating}
                        value={
                          feeBeingEdited === PAYOUT
                            ? valueOfFeeBeingEdited
                            : centsToMoneyStringUnadorned(
                              currency,
                              valuation.computeFeeCents(PAYOUT, booking, context) || 0
                            )
                        }
                        isEditingEvenIfBlurred={feeBeingEdited === PAYOUT}
                        onFocus={() => beginToEditFee(PAYOUT, "dollar")}
                        onChange={onFeeValueChange}
                      />
                      <DatumActionWidget
                        disabled={isUpdating}
                        isEditing={feeBeingEdited === PAYOUT}
                        onBeginToEdit={() => {
                          beginToEditFee(PAYOUT, "dollar")
                        }}
                        onSave={() => onSaveFee()}
                        onCancel={() => setFeeBeingEdited(undefined)}
                      />
                      <div>
                        <ContainedIconButton
                          disabled={isUpdating || feeBeingEdited === PAYOUT}
                          style={{
                            position: "relative",
                            top: "10.5px",
                            visibility:
                              valuation.namedFees.find((f) => f.getId() === PAYOUT)
                                ?.overrideValue !== undefined
                                ? "visible"
                                : "hidden",
                          }}
                          className={classes.blackIconButton}
                          caption={isUpdating || feeBeingEdited === PAYOUT ? " " : "Reset"}
                          onClick={() => {
                            onSaveFee(PAYOUT, "")
                          }}
                        >
                          <ClearAll />
                        </ContainedIconButton>
                      </div>
                    </Gh>
                  </TableCell>
                </TableRow>
              )}
              {getFeesForBookingEditor(valuation, advanced)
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
                .concat(valuation.namedFees.filter((f) => f.getId() === "management_fee"))
                .map((f: BookingNamedFee) => {
                  const uneditedValue =
                    advanced && f.kind === "fee-kooptian"
                      ? f.expression
                      : f.valueFormat === "dollar"
                        ? centsToMoneyString(
                          currency,
                          valuation.computeFeeCentsNoOverride(f.getId(), booking, context) || 0
                        )
                        : rateToPercentage(
                          (valuation.computeFeeCentsNoOverride(f.getId(), booking, context) || 0) /
                            100
                        )
                  const editedValue =
                    f.getId() === feeBeingEdited
                      ? valueOfFeeBeingEdited
                      : f.valueFormat === "dollar"
                        ? centsToMoneyStringUnadorned(
                          currency,
                          valuation.computeFeeCents(f.getId(), booking, context) || 0
                        )
                        : rateToPercentageUnadorned(
                          (valuation.computeFeeCents(f.getId(), booking, context) || 0) / 100
                        )
                  const editable = !!f.overridable
                  return (
                    <TableRow key={f.getId()}>
                      <TableCell
                        className={`${stylez.noBorderBottom} ${classes.smallText} ${classes.smallTableCell} ${classes.smallTableCellLeft}`}
                      >
                        <Gv>
                          {f.getId()}

                          {
                            <Typography variant={"caption"}>
                              {f.kind === "fee-kooptian" && f.expression.match(/[a-zA-Z]/g)
                                ? f.expression
                                : f.description}
                            </Typography>
                          }
                        </Gv>
                      </TableCell>
                      <TableCell
                        className={`${stylez.noBorderBottom} ${classes.weeText} ${classes.smallTableCell} ${classes.smallTableCellMid}`}
                      >
                        <Gh>{uneditedValue}</Gh>
                      </TableCell>
                      <TableCell
                        align={"right"}
                        className={`${stylez.noBorderBottom} ${classes.smallText} ${classes.smallTableCell}`}
                        style={{ minWidth: "20em" }}
                      >
                        <Gh left>
                          <TextFieldLikeLabel
                            weeText
                            editable={editable}
                            numeric
                            adornWithCurrency={f.valueFormat === "dollar"}
                            adornWithPercent={f.valueFormat === "percentage"}
                            disabled={isUpdating}
                            value={editedValue}
                            isEditingEvenIfBlurred={feeBeingEdited === f.getId()}
                            onFocus={() => editable && beginToEditFee(f.getId(), f.valueFormat)}
                            onChange={onFeeValueChange}
                          />
                          <DatumActionWidget
                            style={editable ? {} : { visibility: "hidden" }}
                            disabled={isUpdating}
                            isEditing={feeBeingEdited === f.getId()}
                            onBeginToEdit={() => beginToEditFee(f.getId(), f.valueFormat)}
                            onSave={() => onSaveFee()}
                            onCancel={() => setFeeBeingEdited(undefined)}
                          />
                          <div>
                            <ContainedIconButton
                              style={{
                                position: "relative",
                                top: "10.5px",
                                visibility: f.overrideValue !== undefined ? "visible" : "hidden",
                              }}
                              className={classes.blackIconButton}
                              caption={isUpdating || feeBeingEdited === f.getId() ? " " : "Reset"}
                              disabled={isUpdating || feeBeingEdited === f.getId()}
                              onClick={() => {
                                onSaveFee(f.getId(), "")
                              }}
                            >
                              <ClearAll />
                            </ContainedIconButton>
                          </div>
                        </Gh>
                      </TableCell>
                    </TableRow>
                  )
                })}
              {advanced && (
                <TableRow>
                  <TableCell className={`${stylez.noBorderBottom} ${classes.smallText}`}>
                    {JUST_THE_RENT}
                  </TableCell>
                  <TableCell className={`${stylez.noBorderBottom} ${classes.smallText}`}>
                    cost of reservation <i>before</i> fees
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Gh>
      </Gv>
      <Gh right>
        <FormControlLabel
          control={<Switch checked={showAdvanced} onChange={toggleShowAdvanced} name="Advanced" />}
          label="Advanced"
        />
      </Gh>
      <Collapse in={showAdvanced}>
        <CardDescription
          style={{ border: "solid 1px rgb(0, 0, 0, 0.09)", background: "rgb(0,0,0,0.06)" }}
          underBorder={false}
        >
          Additional Details
        </CardDescription>
        <div />
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Data from Hostfully</TableCell>
              <TableCell>Value</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell>
                {centsToMoneyString(currency, booking.guestPaymentCentsImaginary)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Sub-total</TableCell>
              <TableCell>
                {centsToMoneyString(
                  currency,
                  booking.guestPaymentCentsImaginary -
                    (feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0)
                )}
              </TableCell>
            </TableRow>
            {Array.from(feeCentsByName.entries())
              .filter(([a, b]) => a !== SYNTHETIC_MYSTERY_FEE && b !== 0)
              .sortStable(([a], [b]) => a.localeCompare(b))
              .map(([a, b]) => {
                return (
                  <TableRow key={a}>
                    <TableCell>{a}</TableCell>
                    <TableCell>{centsToMoneyString(currency, b)}</TableCell>
                  </TableRow>
                )
              })}
            <TableRow>
              <TableCell>Computation Version</TableCell>
              <TableCell>{booking.valuation.netIncome.codeVersion}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Collapse>
    </Gv>
  )
}

export default NetIncomeFormulaEditableFeesView
