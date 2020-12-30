import React, { useRef, useState } from "react"
import BookingValuation, { BookingNamedFee } from "../../entity/booking-valuation"
import { BOOKING_COST, bookingValuationCopy, PAYOUT } from "../../lib/invoice/booking-computation"
import { AlertError } from "../../lib/alerts/alerts"
import { CURRENCY_TEXT, toSentenceCase } from "../../lib/text/text"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Theme,
} from "@material-ui/core"
import Gv from "../grid/gv"
import CardDescription from "../card-description"
import Gh from "../grid/gh"
import { makeStyles } from "@material-ui/core/styles"
import stylez from "../../styles/Common.module.css"
import DatumActionWidget from "../datum-action-widget"
import Focusable from "../focusable"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { FORBIDDEN_FORMULA_CHAR, parseMathError } from "../../lib/math/maths"
import BookingComposite from "../../entity/booking-composite"
import { centsToDollarString, centsToDollarStringUnadorned } from "../../lib/money/money"
import TextFieldLikeLabel from "../text-field-like-label"

const useStyles = makeStyles((theme: Theme) => ({
  smallText: {
    fontSize: theme.typography.caption.fontSize,
  },
  valuationEditorCardContent: {
    paddingBottom: theme.spacing(),
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },
  valuationTextField: {
    width: theme.spacing() * 45,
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

const NetIncomeFormulaEditableFeesView: React.FunctionComponent<{
  booking: BookingComposite
  advanced?: boolean
}> = ({ booking, advanced }) => {
  const classes = useStyles()
  const { valuation } = booking
  const [editText, setEditText] = useState(valuation.netIncome.expression)
  const [formulaError, setFormulaError] = useState("")
  const [, setValuationAttention] = useState<"focus" | "blur">("blur")
  const [isEditingIncome, setIsEditingIncome] = useState(false)
  const [feeBeingEdited, setFeeBeingEdited] = useState<string | undefined>()
  const [valueOfFeeBeingEdited, setValueOfFeeBeingEdited] = useState<string>("")
  const [isUpdating, setIsUpdating] = useState(false)
  const valuationTextFieldRef = useRef(null)
  const updateValuation = useUpdateBookingValuation()
  const { alerter } = useAlerts()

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
    if (!value.match(CURRENCY_TEXT)) {
      return
    }
    console.log(`changed fee "${feeBeingEdited}" to ${value}`)
    setValueOfFeeBeingEdited(value)
  }
  const onSaveFee = () => {
    const fee = valuation.namedFees.find((f) => f.getId() === feeBeingEdited)
    if (!fee) {
      return
    }
    const cents = Number(valueOfFeeBeingEdited)
    if (isNaN(cents)) {
      throw new AlertError(
        "Fee adjustments must be numeric values.",
        `Fee was: ${fee.getId()}, value was: ${valueOfFeeBeingEdited}`
      )
    }
    const newValuation = valuation.withFeeOverride(fee, { cents })
    setIsUpdating(true)
    updateValuation(newValuation)
      .then(() => {
        setFeeBeingEdited(undefined)
      })
      .catch((e) => {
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

  function beginToEditFee(feeId: string) {
    if (feeBeingEdited === feeId) {
      return
    }
    setValueOfFeeBeingEdited(
      centsToDollarStringUnadorned(valuation.computeFeeCents(feeId, booking) || 0)
    )
    setFeeBeingEdited(feeId)
  }

  return (
    <Gv>
      <div />
      <CardDescription
        style={{ border: "solid 1px rgb(0, 0, 0, 0.09)", background: "rgb(0,0,0,0.06)" }}
        underBorder={false}
      >
        Net Client Income
      </CardDescription>
      <div />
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
          className={`${classes.valuationTextField} ${classes.textField} ${classes.noMarginBottom}`}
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
        <Table size={"small"} cellSpacing={0}>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Original Amount</TableCell>
              <TableCell>Adjusted Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!advanced && (
              <TableRow>
                <TableCell className={`${stylez.noBorderBottom} ${classes.smallText}`}>
                  {PAYOUT} (revenue)
                </TableCell>
                <TableCell className={`${stylez.noBorderBottom} ${classes.smallText}`}>
                  {centsToDollarString(valuation.computeFeeCentsNoOverride(PAYOUT, booking) || 0)}
                </TableCell>
                <TableCell
                  align={"right"}
                  className={`${stylez.noBorderBottom} ${classes.smallText}`}
                >
                  <Gh right>
                    <TextFieldLikeLabel
                      wee
                      editable
                      cents
                      adornWithDollar
                      disabled={isUpdating}
                      value={
                        feeBeingEdited === PAYOUT
                          ? valueOfFeeBeingEdited
                          : centsToDollarStringUnadorned(
                            valuation.computeFeeCents(PAYOUT, booking) || 0
                          )
                      }
                      isEditingEvenIfBlurred={feeBeingEdited === PAYOUT}
                      onFocus={() => beginToEditFee(PAYOUT)}
                      onChange={onFeeValueChange}
                    />
                    <DatumActionWidget
                      disabled={isUpdating}
                      isEditing={feeBeingEdited === PAYOUT}
                      onBeginToEdit={() => {
                        beginToEditFee(PAYOUT)
                      }}
                      onSave={onSaveFee}
                      onCancel={() => setFeeBeingEdited(undefined)}
                    />
                  </Gh>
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
                const uneditedValue =
                  advanced && f.kind === "fee-kooptian"
                    ? f.expression
                    : centsToDollarString(
                      valuation.computeFeeCentsNoOverride(f.getId(), booking) || 0
                    )
                const editedValue =
                  f.getId() === feeBeingEdited
                    ? valueOfFeeBeingEdited
                    : centsToDollarStringUnadorned(
                      valuation.computeFeeCents(f.getId(), booking) || 0
                    )
                return (
                  <TableRow key={f.getId()}>
                    <TableCell className={`${stylez.noBorderBottom} ${classes.smallText}`}>
                      {f.getId()}
                    </TableCell>
                    <TableCell className={`${stylez.noBorderBottom} ${classes.smallText}`}>
                      {uneditedValue}
                    </TableCell>
                    <TableCell
                      align={"right"}
                      className={`${stylez.noBorderBottom} ${classes.smallText}`}
                    >
                      <Gh right>
                        <TextFieldLikeLabel
                          wee
                          editable
                          cents
                          adornWithDollar
                          disabled={isUpdating}
                          value={editedValue}
                          isEditingEvenIfBlurred={feeBeingEdited === f.getId()}
                          onFocus={() => beginToEditFee(f.getId())}
                          onChange={onFeeValueChange}
                        />
                        <DatumActionWidget
                          disabled={isUpdating}
                          isEditing={feeBeingEdited === f.getId()}
                          onBeginToEdit={() => beginToEditFee(f.getId())}
                          onSave={onSaveFee}
                          onCancel={() => setFeeBeingEdited(undefined)}
                        />
                      </Gh>
                    </TableCell>
                  </TableRow>
                )
              })}
            {advanced && (
              <TableRow>
                <TableCell className={`${stylez.noBorderBottom} ${classes.smallText}`}>
                  {BOOKING_COST}
                </TableCell>
                <TableCell className={`${stylez.noBorderBottom} ${classes.smallText}`}>
                  cost of reservation <i>before</i> fees
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Gv>
    </Gv>
  )
}

export default NetIncomeFormulaEditableFeesView
