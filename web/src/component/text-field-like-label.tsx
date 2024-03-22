import React, { FunctionComponent, MutableRefObject, useState } from "react"
import { InputAdornment, TextField, Theme } from "@mui/material"
import makeStyles from "@mui/styles/makeStyles"
import CommonCss from "../styles/Common.module.css"
import { joinTheTruthy } from "../lib/text/text"
import { useTheme } from "@mui/styles"
import { getAdornment } from "../lib/money/currency"
import { useDefaultInvoiceCurrency } from "../lib/data/i18n-ops"

const useStyles = makeStyles((theme: Theme) => ({
  smallText: {
    fontSize: theme.typography.caption.fontSize,
  },
  textField: {
    marginTop: theme.spacing(),
    marginBottom: theme.spacing(),
  },
  textInputReadOnly: {
    color: theme.palette.text.primary,
  },
  numericTextField: {
    width: theme.spacing(15),
  },
  numericTextFieldWee: {
    width: theme.spacing(10),
  },
  numericTextFieldWeeAdorned: {
    width: theme.spacing(12),
  },
  percentTextField: {
    width: theme.spacing(12),
  },
  alignPercent: {},
  adornment: {
    "& > p": {
      fontSize: "0.75rem",
    },
  },
}))

export type Adornable = {
  adornWithCurrency?: boolean
  adornWithPercent?: boolean
}

const TextFieldLikeLabel: FunctionComponent<
  {
    multiline?: boolean
    label?: string
    value: string
    placeholder?: string
    helperText?: string
    className?: string
    labelClassName?: string
    editable?: boolean
    numeric?: boolean
    weeText?: boolean
    isEditingEvenIfBlurred?: boolean
    disabled?: boolean
    onClick?: (evt: React.MouseEvent) => void
    onFocus?: () => void
    onBlur?: () => void
    onSubmit?: () => void
    onCancel?: () => void
    onChange?: (value: string) => void
    inputRef?: MutableRefObject<unknown>
    error?: boolean
    width?: number
  } & Adornable
> = ({
  multiline,
  label,
  value,
  helperText,
  className,
  labelClassName,
  editable,
  numeric,
  weeText,
  isEditingEvenIfBlurred,
  disabled,
  adornWithCurrency,
  adornWithPercent,
  onClick,
  onFocus,
  onBlur,
  onChange,
  onSubmit,
  onCancel,
  inputRef,
  error,
  placeholder,
  width,
}) => {
  const theme = useTheme()
  const classes = useStyles()
  const [isFocused, setIsFocused] = useState(false)
  const { data: currency } = useDefaultInvoiceCurrency()
  const adornment = currency && getAdornment(currency)
  const numericFieldClass = numeric
    ? weeText
      ? adornWithCurrency || adornWithPercent
        ? classes.numericTextFieldWeeAdorned
        : classes.numericTextFieldWee
      : adornWithPercent
        ? classes.percentTextField
        : classes.numericTextField
    : ""
  const weeInputClass = weeText ? classes.smallText : ""
  const textAlignClass = numeric && adornWithPercent ? classes.alignPercent : undefined
  const hideBorderClass = !editable
    ? CommonCss.hideTextFieldBorderAlways
    : !isFocused && !isEditingEvenIfBlurred
      ? CommonCss.hideTextFieldBorder
      : ""
  const setFocus = (isFocusedNow: boolean) => {
    const wasFocused = isFocused
    setIsFocused(isFocusedNow)
    if (onFocus && !wasFocused && isFocusedNow) {
      onFocus()
    }
    if (onBlur && wasFocused && !isFocusedNow) {
      onBlur()
    }
  }
  const emitChange = (value: string) => {
    if (onChange) {
      onChange(value)
    }
  }
  return (
    <TextField
      multiline={multiline}
      size={"small"}
      focused={!editable ? false : undefined}
      inputProps={{
        className: `${joinTheTruthy([
          classes.textInputReadOnly,
          weeInputClass,
          textAlignClass,
          labelClassName,
        ])}`,
      }}
      InputProps={{
        readOnly: !editable,
        startAdornment: adornWithCurrency
          ? !!adornment?.start.symbol && (
            <InputAdornment className={classes.adornment} position={"start"}>
              {adornment.start.symbol}
            </InputAdornment>
          )
          : undefined,
        endAdornment: adornWithPercent ? (
          <InputAdornment position="end">%</InputAdornment>
        ) : adornWithCurrency ? (
          !!adornment?.end.symbol && (
            <InputAdornment className={classes.adornment} position={"end"}>
              {adornment.end.symbol}
            </InputAdornment>
          )
        ) : undefined,
      }}
      disabled={disabled}
      label={label}
      value={value}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onChange={(e) => emitChange(e.target.value)}
      onClick={onClick}
      onSubmit={onSubmit}
      onKeyPress={(e) => {
        if (onSubmit && e.key === "Enter") {
          onSubmit()
        }
        if (onCancel && e.key === "Escape") {
          onCancel()
        }
      }}
      variant={"outlined"}
      className={`${joinTheTruthy([
        classes.textField,
        className,
        numericFieldClass,
        hideBorderClass,
      ])}`}
      helperText={helperText}
      inputRef={inputRef}
      FormHelperTextProps={{}}
      error={error}
      placeholder={placeholder}
      style={width ? { width: theme.spacing(width) } : {}}
    />
  )
}

export default TextFieldLikeLabel
