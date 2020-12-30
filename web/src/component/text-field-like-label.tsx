import React, { FunctionComponent, useState } from "react"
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
  centsTextField: {
    width: theme.spacing() * 15,
  },
  centsTextFieldWee: {
    width: theme.spacing() * 10,
  },
  centsTextFieldWeeAdorned: {
    width: theme.spacing() * 12,
  },
}))

const TextFieldLikeLabel: FunctionComponent<{
  label?: string
  value: string
  helperText?: string
  className?: string
  editable?: boolean
  cents?: boolean
  wee?: boolean
  isEditingEvenIfBlurred?: boolean
  disabled?: boolean
  adornWithDollar?: boolean
  onFocus?: () => void
  onBlur?: () => void
  onChange?: (value: string) => void
}> = ({
  label,
  value,
  helperText,
  className,
  editable,
  cents,
  wee,
  isEditingEvenIfBlurred,
  disabled,
  adornWithDollar,
  onFocus,
  onBlur,
  onChange,
}) => {
  const classes = useStyles()
  const [isFocused, setIsFocused] = useState(false)
  const centsFieldClass = cents
    ? wee
      ? adornWithDollar
        ? classes.centsTextFieldWeeAdorned
        : classes.centsTextFieldWee
      : classes.centsTextField
    : ""
  const weeInputClass = wee ? classes.smallText : ""
  const hideBorderClass = !isFocused && !isEditingEvenIfBlurred ? CommonCss.hideTextFieldBorder : ""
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
      size={"small"}
      focused={!editable ? false : undefined}
      inputProps={{
        className: `${joinTheTruthy([classes.textInputReadOnly, weeInputClass])}`,
      }}
      InputProps={{
        readOnly: !editable,
        startAdornment: adornWithDollar ? (
          <InputAdornment position="start">$</InputAdornment>
        ) : undefined,
      }}
      disabled={disabled}
      label={label}
      value={value}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onChange={(e) => emitChange(e.target.value)}
      variant={"outlined"}
      className={`${joinTheTruthy([
        classes.textField,
        className,
        centsFieldClass,
        hideBorderClass,
      ])}`}
      helperText={helperText}
      FormHelperTextProps={{}}
    />
  )
}

export default TextFieldLikeLabel
