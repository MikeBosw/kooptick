import React, { FunctionComponent } from "react"
import { TextField, Theme } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import stylez from "../styles/Common.module.css"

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
}))

const TextFieldLikeLabel: FunctionComponent<{
  label?: string
  value: string
  helperText?: string
  className?: string
  editable?: boolean
  wee?: boolean
}> = ({ label, value, helperText, className, editable, wee }) => {
  const classes = useStyles()
  return (
    <TextField
      size={"small"}
      focused={false}
      inputProps={{
        className: `${classes.textInputReadOnly}${wee ? ` ${classes.smallText}` : ""}`,
      }}
      InputProps={{
        readOnly: !editable,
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

export default TextFieldLikeLabel
