import React, { FunctionComponent } from "react"
import { TextField, Theme } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import stylez from "../styles/Common.module.css"

const useStyles = makeStyles((theme: Theme) => ({
  textField: {
    width: theme.spacing() * 40,
    marginTop: theme.spacing(),
    marginBottom: theme.spacing(),
  },
  textInputReadOnly: {
    color: theme.palette.text.primary,
    fontSize: "0.875rem",
  },
}))

const TextFieldAsLabel: FunctionComponent<{
  label: string
  value: string
  helperText: string
  className?: string
}> = ({ label, value, helperText, className }) => {
  const classes = useStyles()
  return (
    <TextField
      size={"small"}
      focused={false}
      inputProps={{
        className: classes.textInputReadOnly,
      }}
      InputProps={{
        readOnly: true,
      }}
      label={label}
      value={value}
      variant={"outlined"}
      className={`${classes.textField} ${className} ${stylez.alwaysGrayTextFieldBorder}`}
      helperText={helperText}
      FormHelperTextProps={{}}
    />
  )
}

export default TextFieldAsLabel
