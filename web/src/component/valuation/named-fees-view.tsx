import React, { RefObject, useEffect, useRef, useState } from "react"
import BookingValuation, { createBookingFee, KooptianFee } from "../../entity/booking-valuation"
import {
  Card,
  CardContent,
  FormHelperText,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Theme,
  Typography,
} from "@mui/material"
import makeStyles from "@mui/styles/makeStyles"
import Gv from "../grid/gv"
import CardDescription from "../card-description"
import { Add } from "@mui/icons-material"
import ContainedIconButton from "../contained-icon-button"
import Gh from "../grid/gh"
import DatumActionWidget from "../datum-action-widget"
import Focusable from "../focusable"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import { AlertError } from "../../lib/alerts/alerts"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { joinTheTruthy, toSentenceCase } from "../../lib/text/text"
import CommonCss from "../../styles/Common.module.css"
import { be } from "../../lib/nulls"
import {
  getInMemoryCleaningFeeCents,
  getInMemoryManagementRate,
  JUST_THE_RENT,
} from "../../lib/invoice/booking-computation"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../lib/data/kooptian-ops"
import { useDefaultInvoiceCurrency } from "../../lib/data/i18n-ops"
import { getAdornment } from "../../lib/money/currency"

const useStyles = makeStyles((theme: Theme) => ({
  valuationEditorCardContent: {
    paddingTop: 0,
    paddingBottom: theme.spacing(),
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },

  textField: {
    marginTop: theme.spacing(),
    marginBottom: theme.spacing(2),
  },
  textFieldShort: {
    width: theme.spacing(9),
  },
  textFieldLong: {
    width: theme.spacing(30),
  },
  textInput: {
    fontSize: "0.925rem",
  },
  textInputReadOnly: {
    color: theme.palette.text.primary,
    fontSize: "0.925rem",
  },
  textInputLikeTypography: {
    fontSize: "0.875rem",
    textAlign: "center",
    marginTop: theme.spacing(0.5),
    paddingTop: theme.spacing(0.625),
    paddingBottom: theme.spacing(),
    color: theme.palette.text.primary,
  },
  textFieldShimToMakeSizeConsistent: {
    marginLeft: theme.spacing(1.625),
    marginRight: theme.spacing(1.625),
    borderLeft: "1px solid transparent",
    borderRight: "1px solid transparent",
  },
  tightTableCell: {
    paddingTop: theme.spacing(),
    paddingBottom: theme.spacing(),
    paddingLeft: 0,
    paddingRight: 0,
    "&:last-child": {
      paddingTop: theme.spacing(),
      paddingBottom: theme.spacing(),
      paddingLeft: 0,
      paddingRight: 0,
    },
  },
  tightTableHeadCell: {
    paddingTop: theme.spacing(),
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    verticalAlign: "bottom",
    "&:last-child": {
      paddingTop: theme.spacing(),
      paddingBottom: 0,
      paddingLeft: 0,
      paddingRight: 0,
      verticalAlign: "bottom",
    },
  },
}))

const NamedFeesView: React.FunctionComponent<{
  valuation: BookingValuation
  closing: boolean
  onNetIncomeConflict: () => void
  onBeginEdit: () => void
}> = ({ valuation, closing, onNetIncomeConflict, onBeginEdit }) => {
  const classes = useStyles()
  const [feeToEdit, setFeeToEdit] = useState<KooptianFee | undefined>()
  const nameTextFieldRef = useRef<Focusable>(null)
  const amountTextFieldRef = useRef<Focusable>(null)
  const [needsFocus, setNeedsFocus] = useState<{ target: RefObject<Focusable>; cursor?: number }>()
  const updateValuation = useUpdateBookingValuation()
  const { alerter } = useAlerts()
  const [awaitingUpdate, setAwaitingUpdate] = useState<BookingValuation>()
  const [amountText, setAmountText] = useState(feeToEdit?.expression)
  // when this text changes, the income formula should change; need a callback
  const [feeNameText, setFeeNameText] = useState(feeToEdit?.displayName)
  const [feeNameError, setFeeNameError] = useState(false)
  const [flashMsg, setFlashMsg] = useState("")
  const [shouldHighlightIncome, setShouldHighlightIncome] = useState(false)
  const [isFlashMsgError, setIsFlashMsgError] = useState(false)
  const { data: prefs } = useKooptianPrefs()
  const updatePrefs = useUpdateKooptianPrefs()
  useEffect(() => {
    if (!shouldHighlightIncome) {
      return
    }
    console.log("will highlight income")
    const t = setTimeout(() => {
      setShouldHighlightIncome(false)
      onNetIncomeConflict()
    }, 1500)
    return () => clearTimeout(t)
  }, [shouldHighlightIncome])
  useEffect(() => {
    const timer = setTimeout(() => {
      setFeeNameError(false)
      setFlashMsg("")
      setIsFlashMsgError(false)
    }, 12000)
    return () => clearTimeout(timer)
  }, [flashMsg])
  useEffect(() => {
    if (!needsFocus) {
      return
    }
    const current = needsFocus.target.current
    if (!current) {
      return
    }
    current.focus()
    const cursor = needsFocus.cursor
    if (cursor !== undefined) {
      current.setSelectionRange(cursor, cursor)
    }
    setNeedsFocus(undefined)
  }, [needsFocus, needsFocus?.target.current])
  useEffect(() => {
    if (!closing) {
      return
    }
    setFeeToEdit(undefined)
  }, [closing])
  const { data: currency } = useDefaultInvoiceCurrency()

  if (!prefs || !currency) {
    return <span />
  }
  const adornment = getAdornment(currency)
  const setErrorMsg = (error: string) => {
    setFlashMsg(error)
    setIsFlashMsgError(true)
  }
  const persist = (
    getValuation: () => BookingValuation,
    msgIfFailed: string,
    msgIfSuccess?: string
  ) => {
    let newValuation: BookingValuation
    try {
      newValuation = getValuation()
    } catch (e) {
      setErrorMsg(e instanceof AlertError ? toSentenceCase(e.message) : msgIfFailed)
      return
    }
    setAwaitingUpdate(newValuation)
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
    }
    doPersist()
      .then(() => {
        if (msgIfSuccess) {
          setFlashMsg(msgIfSuccess)
        }
      })
      .catch((e) => {
        alerter.tellKooptian(e instanceof AlertError ? toSentenceCase(e.message) : msgIfFailed)
        console.log("failed to update valuation:", e)
      })
      .finally(() => setAwaitingUpdate(undefined))
  }

  const startEditing = (f: KooptianFee, field?: "name" | "amount") => {
    if (feeToEdit !== f) {
      onBeginEdit()
    }
    setFeeToEdit(f)
    if (feeToEdit !== f) {
      setAmountText(toAmountText(f))
      setFeeNameText(f.displayName)
    }
    if (field === undefined) {
      return
    }
    setNeedsFocus({
      target: field === "name" ? nameTextFieldRef : amountTextFieldRef,
    })
  }

  const onAdd = () => {
    const newNamedFees = [...valuation.namedFees]
    const untitledFeeCount = newNamedFees.filter((f) => f.getId().startsWith("untitled_fee")).length
    const newFeeName = untitledFeeCount ? `Untitled Fee ${untitledFeeCount + 1}` : "Untitled Fee"
    const newValuation = valuation.withNewFee({
      kind: "fee-kooptian",
      displayName: newFeeName,
      expression: "0",
      description: "",
      valueFormat: "dollar",
    })
    persist(
      () => newValuation,
      "Sorry! Could not add a new fee.\nPlease wait a minute and try again."
    )
    setFlashMsg("Update your Booking Income formula to include the new fee.")
  }
  const toAmountText = (fee: KooptianFee): string => {
    if (fee.valueFormat === "percentage" && !isNaN(Number(fee.expression))) {
      return `${Number(fee.expression) * 100}`
    }
    return fee.expression
  }
  const fromAmountText = (fee: KooptianFee, amount: string): string => {
    if (fee.valueFormat === "percentage" && !isNaN(Number(amount))) {
      return `${Number(amount) / 100}`
    }
    return amount
  }
  const onSave = () => {
    const displayName = be(feeNameText).trim() || ""
    const amount = fromAmountText(be(feeToEdit), be(amountText))
    if (!displayName.length) {
      setFeeNameError(true)
      setErrorMsg("A fee's name cannot be blank.")
      return
    }
    if (displayName !== be(feeToEdit).displayName) {
      const newId = createBookingFee({
        kind: "fee-kooptian",
        expression: amount,
        displayName,
        description: "",
        valueFormat: be(feeToEdit).valueFormat,
      }).getId()
      const conflict = valuation.namedFees.find((f) => f.getId() === newId && f !== feeToEdit)
      if (conflict) {
        setFeeNameError(true)
        setErrorMsg(`There is already a fee called "${conflict.displayName}."`)
        return
      }
      if (newId === JUST_THE_RENT) {
        setFeeNameError(true)
        setErrorMsg(`The name "${JUST_THE_RENT}" is already taken.`)
        return
      }
    }
    persist(
      () => valuation.withRevisedFee(be(feeToEdit), { displayName, amount }),
      "Sorry! Could not edit the fee.\nPlease wait a minute and try again."
    )
    nameTextFieldRef.current?.blur()
    amountTextFieldRef.current?.blur()
    setFeeToEdit(undefined)
  }
  const onCancel = () => {
    setFeeToEdit(undefined)
  }
  const onDelete = (f: KooptianFee) => {
    try {
      valuation.withoutFee(f)
    } catch (e) {
      onNetIncomeConflict()
    }
    persist(
      () => valuation.withoutFee(f),
      "Sorry! Could not delete fee.\nPlease wait a minute and try again."
    )
    if (valuation.netIncome.expression.indexOf(f.getId()) < 0) {
      setFlashMsg("")
    }
  }
  const helperMessage = flashMsg || " "
  return (
    <Card variant={"outlined"}>
      <Gv>
        <CardDescription>Would you like to change or add anything?</CardDescription>
        <CardContent className={classes.valuationEditorCardContent}>
          <Gv>
            <Table size={"small"} cellSpacing={0}>
              <TableHead>
                <TableRow>
                  <TableCell className={classes.tightTableHeadCell} align={"center"}>
                    <Typography variant={"overline"}>Name</Typography>
                  </TableCell>
                  <TableCell className={classes.tightTableHeadCell} align={"center"}>
                    <Typography variant={"overline"}>Amount</Typography>
                  </TableCell>
                  <TableCell className={classes.tightTableCell} align={"right"}>
                    <Gh right>
                      <ContainedIconButton onClick={() => onAdd()} color={"secondary"}>
                        <Add />
                      </ContainedIconButton>
                    </Gh>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(awaitingUpdate || valuation).namedFees
                  .filter(
                    (n) =>
                      n.kind === "fee-kooptian" &&
                      (n.uneditable === false || (!n.uneditable && !n.advanced))
                  )
                  .map((f) => {
                    if (f.kind !== "fee-kooptian") {
                      return
                    }
                    const isEditingThis = feeToEdit === f
                    const hideBorder = !isEditingThis || !!awaitingUpdate
                    const hideBorderAlways = !!f.cannotRename
                    const hideBorderAlwaysForValue = !!f.uneditable
                    const isDollarFormat = f.valueFormat === "dollar"
                    const isPercentFormat = f.valueFormat === "percentage"
                    return (
                      <TableRow key={f.getId()}>
                        <TableCell className={classes.tightTableCell} align={"center"}>
                          <TextField
                            className={
                              hideBorderAlways
                                ? CommonCss.hideTextFieldBorderAlways
                                : hideBorder
                                  ? CommonCss.hideTextFieldBorder
                                  : ""
                            }
                            style={{ width: "100%" }}
                            size={"small"}
                            disabled={f.cannotRename}
                            variant={"outlined"}
                            value={isEditingThis ? feeNameText : f.displayName}
                            inputProps={{
                              className: classes.textInputLikeTypography,
                              onKeyPress: (e) => {
                                if (e.key !== "Enter") {
                                  return
                                }
                                e.preventDefault()
                                onSave()
                              },
                            }}
                            InputProps={{}}
                            inputRef={isEditingThis ? nameTextFieldRef : undefined}
                            error={isEditingThis && feeNameError}
                            onFocus={() => {
                              startEditing(f)
                            }}
                            onChange={(e) => {
                              const text = e.target.value
                              if (!text.match(/^[a-zA-Z0-9 ]*$/)) {
                                return
                              }
                              setFeeNameError(false)
                              setErrorMsg("")
                              setFeeNameText(text)
                            }}
                          />
                        </TableCell>
                        <TableCell className={classes.tightTableCell} align={"center"}>
                          <TextField
                            style={{ width: "100%" }}
                            size={"small"}
                            disabled={f.kind !== "fee-kooptian" || f.uneditable}
                            variant={"outlined"}
                            value={isEditingThis ? amountText : toAmountText(f)}
                            className={joinTheTruthy([
                              classes.textFieldShort,
                              hideBorderAlwaysForValue
                                ? CommonCss.hideTextFieldBorderAlways
                                : hideBorder
                                  ? CommonCss.hideTextFieldBorder
                                  : "",
                            ])}
                            inputProps={{
                              className: classes.textInputLikeTypography,
                              style: {
                                textAlign: isDollarFormat ? "right" : "left",
                              },
                              onKeyPress: (e) => {
                                if (e.key !== "Enter") {
                                  return
                                }
                                e.preventDefault()
                                onSave()
                              },
                            }}
                            InputProps={{
                              startAdornment: isDollarFormat && !!adornment.start.symbol && (
                                <InputAdornment position={"start"}>
                                  {adornment.start.symbol}
                                </InputAdornment>
                              ),
                              endAdornment:
                                (isPercentFormat && (
                                  <InputAdornment position="end">%</InputAdornment>
                                )) ||
                                (isDollarFormat && !!adornment.end.symbol && (
                                  <InputAdornment position={"end"}>
                                    {adornment.end.symbol}
                                  </InputAdornment>
                                )),
                            }}
                            inputRef={isEditingThis ? amountTextFieldRef : undefined}
                            onFocus={() => {
                              if (f.kind !== "fee-kooptian" || f.uneditable) {
                                return
                              }
                              startEditing(f)
                            }}
                            onChange={(e) => {
                              const value = e.target.value
                              if (!value.match(/^[0-9 ]*[.]?[0-9 ]*$/)) {
                                return
                              }
                              setAmountText(value)
                            }}
                          />
                        </TableCell>
                        <TableCell className={classes.tightTableCell} align={"right"}>
                          <div style={{ verticalAlign: "center" }}>
                            {f.kind === "fee-kooptian" && !f.uneditable && (
                              <DatumActionWidget
                                isEditing={isEditingThis}
                                onBeginToEdit={() => startEditing(f, "amount")}
                                onSave={onSave}
                                onCancel={onCancel}
                                onDelete={f.indelible ? undefined : () => onDelete(f)}
                                alwaysFullSize
                              />
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
              </TableBody>
            </Table>
            <Gv squish>
              <Gh>
                <FormHelperText
                  style={
                    !!flashMsg && !isFlashMsgError
                      ? {
                        fontWeight: "bold",
                      }
                      : {}
                  }
                  error={!!flashMsg && isFlashMsgError}
                >
                  {helperMessage}
                </FormHelperText>
              </Gh>
            </Gv>
          </Gv>
        </CardContent>
      </Gv>
    </Card>
  )
}

export default NamedFeesView
