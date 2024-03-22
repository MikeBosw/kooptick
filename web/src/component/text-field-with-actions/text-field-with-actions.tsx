import React, { ReactElement, useEffect, useRef, useState } from "react"
import Gh from "../grid/gh"
import TextFieldLikeLabel, { Adornable } from "../text-field-like-label"
import DatumActionWidget from "../datum-action-widget"
import Focusable from "../focusable"
import { FormControl, FormHelperText, FormLabel, Theme } from "@mui/material"

import makeStyles from "@mui/styles/makeStyles"
import Gv from "../grid/gv"
import { useAlerts } from "../../lib/alerts/alerts-context"

const useStyles = makeStyles((theme: Theme) => ({
  label: {
    fontSize: theme.typography.overline.fontSize,
  },
}))

interface TextFieldWithActionsProps<T> {
  startInEditModeAndGrabFocus?: boolean
  defaultValue: string
  disabled?: boolean
  context: T
  onSave: (valueUnrendered: string, context: T) => Promise<void>
  onCancel?: () => void
  weeButtons?: boolean
  label?: string
  render?: {
    valueToRendering: (s: string) => string
    renderingToValue: (s: string) => string
    allowInput: (rendered: string) => boolean
  }
  textFieldProps?: {
    className?: string
    labelClassName?: string
    numeric?: boolean
    placeholder?: string
    multiline?: boolean
    width?: number
  } & Adornable
  helperMessage?: string | false
  className?: string
  showErrorsAsPopUp?: boolean
}

export function TextFieldWithActions<T>({
  startInEditModeAndGrabFocus,
  defaultValue,
  disabled,
  onSave: onSaveProp,
  onCancel: onCancelProp,
  textFieldProps,
  helperMessage,
  render,
  label,
  weeButtons,
  context,
  className,
  showErrorsAsPopUp,
}: TextFieldWithActionsProps<T>): ReactElement {
  const { renderingToValue, valueToRendering, allowInput } = render || {
    renderingToValue: (s) => s,
    valueToRendering: (s) => s,
    allowInput: () => true,
  }
  const { alerter } = useAlerts()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const renderedValue = valueToRendering(defaultValue)
  const [value, setValue] = useState(renderedValue)
  const inputRef = useRef()
  const [grabbedFocusOnInit, setGrabbedFocusOnInit] = useState(false)
  const classes = useStyles()
  useEffect(() => {
    if (!startInEditModeAndGrabFocus) {
      return
    }
    if (grabbedFocusOnInit) {
      return
    }
    const input = inputRef.current
    if (!input) {
      return
    }
    setIsEditing(true)
    const timeout = setTimeout(() => {
      const current = inputRef.current
      if (!current) {
        return
      }
      const focusable = current as Focusable
      focusable.focus()
      setGrabbedFocusOnInit(true)
    }, 500)
    return () => clearTimeout(timeout)
  }, [startInEditModeAndGrabFocus, inputRef.current, grabbedFocusOnInit])

  const onBeginToEdit = () => {
    const input = inputRef.current
    if (input) {
      (input as Focusable).focus()
    }
  }
  const onCancel = () => {
    const input = inputRef.current
    if (input) {
      (input as Focusable).blur()
    }
    setIsEditing(false)
    setValue(valueToRendering(defaultValue))
    setErrorMsg("")
    onCancelProp && onCancelProp()
  }
  const onSave = () => {
    setIsSaving(true)
    onSaveProp(renderingToValue(value), context)
      .then(() => {
        const input = inputRef.current
        if (input) {
          (input as Focusable).blur()
        }
        setValue(valueToRendering(renderingToValue(value)))
        setIsEditing(false)
      })
      .catch((e) => {
        if (showErrorsAsPopUp) {
          alerter.tellKooptian(e.toString())
        } else {
          if (e instanceof Error) {
            setErrorMsg(e.message)
          } else {
            setErrorMsg(e.toString())
          }
        }
      })
      .finally(() => setIsSaving(false))
  }
  const onChange = (newValue: string) => {
    if (isSaving) {
      return
    }
    if (!allowInput(newValue)) {
      return
    }

    setErrorMsg("")
    setValue(newValue)
  }

  return (
    <FormControl className={className}>
      <FormLabel className={classes.label}>{label}</FormLabel>
      <Gh>
        <TextFieldLikeLabel
          {...textFieldProps}
          onFocus={() => setIsEditing(true)}
          editable={true}
          isEditingEvenIfBlurred={isEditing}
          inputRef={inputRef}
          disabled={disabled}
          value={value}
          onChange={onChange}
          error={!!errorMsg}
          onSubmit={onSave}
          onCancel={onCancel}
          helperText={errorMsg || helperMessage || (helperMessage === false ? "" : " ")}
          weeText={weeButtons}
        />
        <span />
        <Gv squish>
          <DatumActionWidget
            disabled={disabled || isSaving}
            isEditing={isEditing}
            onBeginToEdit={onBeginToEdit}
            onSave={onSave}
            onCancel={onCancel}
            wee={weeButtons}
          />
          {helperMessage !== false && <FormHelperText> </FormHelperText>}
        </Gv>
      </Gh>
    </FormControl>
  )
}
export default TextFieldWithActions
