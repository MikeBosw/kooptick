import React, { FunctionComponent, MutableRefObject, useState } from "react"
import { InputAdornment, TextField, Theme } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import CommonCss from "../styles/Common.module.css"
import { joinTheTruthy } from "../lib/text/text"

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
    width: theme.spacing() * 15,
  },
  numericTextFieldWee: {
    width: theme.spacing() * 10,
  },
  numericTextFieldWeeAdorned: {
    width: theme.spacing() * 12,
  },
  percentTextField: {
    width: theme.spacing() * 12,
  },
  alignPercent: {},
}))

export type Adornable =
  | {
      adornWithDollar?: true
      adornWithPercent?: undefined
    }
  | {
      adornWithDollar?: undefined
      adornWithPercent?: true
    }

const TextFieldLikeLabel: FunctionComponent<
  {
    multiline?: boolean
    label?: string
    value: string
    placeholder?: string
    helperText?: string
    className?: string
    editable?: boolean
    numeric?: boolean
    weeText?: boolean
    isEditingEvenIfBlurred?: boolean
    disabled?: boolean
    onFocus?: () => void
    onBlur?: () => void
    onSubmit?: () => void
    onCancel?: () => void
    onChange?: (value: string) => void
    inputRef?: MutableRefObject<unknown>
    error?: boolean
  } & Adornable
> = ({
  multiline,
  label,
  value,
  helperText,
  className,
  editable,
  numeric,
  weeText,
  isEditingEvenIfBlurred,
  disabled,
  adornWithDollar,
  adornWithPercent,
  onFocus,
  onBlur,
  onChange,
  onSubmit,
  onCancel,
  inputRef,
  error,
  placeholder,
}) => {
  const classes = useStyles()
  const [isFocused, setIsFocused] = useState(false)
  const numericFieldClass = numeric
    ? weeText
      ? adornWithDollar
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
        className: `${joinTheTruthy([classes.textInputReadOnly, weeInputClass, textAlignClass])}`,
      }}
      InputProps={{
        readOnly: !editable,
        startAdornment: adornWithDollar ? (
          <InputAdornment position="start">$</InputAdornment>
        ) : undefined,
        endAdornment: adornWithPercent ? (
          <InputAdornment position="end">%</InputAdornment>
        ) : undefined,
      }}
      disabled={disabled}
      label={label}
      value={value}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onChange={(e) => emitChange(e.target.value)}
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
    />
  )
}

export default TextFieldLikeLabel
