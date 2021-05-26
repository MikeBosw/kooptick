import React, { useEffect, useRef, useState } from "react"
import Gh from "../grid/gh"
import TextFieldLikeLabel, { Adornable } from "../text-field-like-label"
import DatumActionWidget from "../datum-action-widget"
import Focusable from "../focusable"
import { FormControl, FormHelperText, FormLabel } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Gv from "../grid/gv"

const useStyles = makeStyles((theme: Theme) => ({
  label: {
    fontSize: theme.typography.overline.fontSize,
  },
}))

const TextFieldWithActions: React.FunctionComponent<{
  startInEditModeAndGrabFocus?: boolean
  defaultValue: string
  disabled?: boolean
  onSave: (valueUnrendered: string) => Promise<void>
  onCancel?: () => void
  weeButtons?: boolean
  label?: string
  render?: {
    valueToRendering: (s: string) => string
    renderingToValue: (s: string) => string
    allowInput: (rendered: string) => boolean
  }
  textFieldProps?: { className?: string; numeric?: boolean; placeholder?: string } & Adornable
  helperMessage?: string | false
}> = ({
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
}) => {
  const { renderingToValue, valueToRendering, allowInput } = render || {
    renderingToValue: (s) => s,
    valueToRendering: (s) => s,
    allowInput: () => true,
  }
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
    onCancelProp && onCancelProp()
  }
  const onSave = () => {
    setIsSaving(true)
    onSaveProp(renderingToValue(value))
      .then(() => {
        const input = inputRef.current
        if (input) {
          (input as Focusable).blur()
        }
        setIsEditing(false)
      })
      .catch((e) => {
        setErrorMsg(e.toString())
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
    <FormControl>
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
          helperText={errorMsg || helperMessage || " "}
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
