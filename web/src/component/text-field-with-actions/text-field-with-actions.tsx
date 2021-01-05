import React, { useRef, useState } from "react"
import Gh from "../grid/gh"
import TextFieldLikeLabel, { Adornable } from "../text-field-like-label"
import DatumActionWidget from "../datum-action-widget"
import Focusable from "../focusable"
import { FormControl, FormHelperText, FormLabel } from "@material-ui/core"

const TextFieldWithActions: React.FunctionComponent<{
  defaultValue: string
  disabled?: boolean
  onSave: (value: string) => Promise<void>
  onCancel?: () => void
  render?: {
    valueToRendering: (s: string) => string
    renderingToValue: (s: string) => string
    allowInput: (rendered: string) => boolean
  }
  textFieldProps?: { className?: string; label?: string; numeric?: boolean } & Adornable
  defaultHelperMessage?: string
}> = ({
  defaultValue,
  disabled,
  onSave: onSaveProp,
  onCancel: onCancelProp,
  textFieldProps,
  defaultHelperMessage,
  render,
}) => {
  const { renderingToValue, valueToRendering, allowInput } = render || {
    renderingToValue: (s) => s,
    valueToRendering: (s) => s,
    allowInput: () => true,
  }
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [value, setValue] = useState(valueToRendering(defaultValue))
  const inputRef = useRef()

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
        helperText={errorMsg || defaultHelperMessage || " "}
        error={!!errorMsg}
        onSubmit={onSave}
      />
      <FormControl>
        <DatumActionWidget
          disabled={disabled || isSaving}
          isEditing={isEditing}
          onBeginToEdit={onBeginToEdit}
          onSave={onSave}
          onCancel={onCancel}
        />
        <FormHelperText> </FormHelperText>
      </FormControl>
    </Gh>
  )
}
export default TextFieldWithActions
