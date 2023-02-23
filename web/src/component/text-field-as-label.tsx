import React from "react"
import { TextField, Theme } from "@mui/material"
import makeStyles from "@mui/styles/makeStyles"
import styles from "../styles/Common.module.css"
import { joinTheTruthy } from "../lib/text/text"

const useStyles = makeStyles((theme: Theme) => ({
  noBorderBottom: {
    borderBottom: "none",
    "&&&:before": {
      borderBottom: "none",
    },
    "&&:before": {
      borderBottom: "none",
    },
    "&:before": {
      borderBottom: "none",
    },
    "&&&::before": {
      borderBottom: "none",
    },
    "&&::before": {
      borderBottom: "none",
    },
    "&::before": {
      borderBottom: "none",
    },
  },
  textFieldReadOnly: {
    color: `${theme.palette.text.primary}`,
    "-webkit-text-fill-color": `${theme.palette.text.primary} !important`,
  },
  textFieldSmallerText: {
    fontSize: theme.typography.body2.fontSize,
  },
  textFieldImmutable: {
    left: theme.spacing(1.5),
    width: `calc(100% + ${theme.spacing(1.5)})`,
  },
}))

const TextFieldAsLabel: React.FunctionComponent<{ value: string; label?: string }> = ({
  value,
  label,
}) => {
  const classes = useStyles()

  return (
    <TextField
      size={"small"}
      inputProps={{
        classes: { underline: classes.noBorderBottom },
        className: joinTheTruthy([classes.textFieldReadOnly, classes.textFieldSmallerText]),
      }}
      InputLabelProps={{
        className: styles.textLabelEnabled,
      }}
      value={value}
      label={label}
      variant={"standard"}
      className={joinTheTruthy(["no-border-at-all", classes.textFieldImmutable])}
      disabled
    />
  )
}
export default TextFieldAsLabel
