import { asField, Entity } from "../../entity/entity"
import { toSentenceCase } from "../../lib/text/text"
import { InputAdornment, TextField, Theme } from "@material-ui/core"
import React, { ReactElement, useState } from "react"
import { makeStyles } from "@material-ui/core/styles"
import { MuiPickersUtilsProvider, KeyboardDatePicker } from "@material-ui/pickers"
import DateFnsUtils from "@date-io/date-fns"

const useStyles = makeStyles((theme: Theme) => ({
  textFieldReadOnly: {
    color: theme.palette.text.primary,
  },
  textFieldMutable: {},
  textFieldCents: {
    width: theme.spacing() * 7,
  },
  textFieldDate: {
    width: theme.spacing() * 10,
  },
  textFieldSmallerText: {
    fontSize: theme.typography.body2.fontSize,
  },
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
  root: {
    background: "pink",
  },
}))

export default function EntityFieldView<T extends Entity<T>, K extends keyof T>({
  entity,
  field: fieldAny,
  onUpdate,
  focus,
  disabled,
  squish,
  onBlur,
  onFocus,
}: {
  entity: T
  field: K
  onUpdate?: (prev: T, next: T) => void
  focus?: boolean
  disabled?: boolean
  squish?: boolean
  onBlur?: () => void
  onFocus?: () => void
}): ReactElement {
  const classes = useStyles()
  const field = asField(entity, fieldAny)
  const meta = entity.meta.fields[field]
  const [realValue, setRealValue] = useState(`${entity[field]}`)
  const [valueAsDate, setValueAsDate] = useState<Date | null>(
    meta.contentType === "timestamp" ? new Date(Number(entity[field])) : null
  )
  const textSizeClass = `${squish ? ` ${classes.textFieldSmallerText}` : ""}`
  const textCentsClass = `${meta.contentType === "cents" ? ` ${classes.textFieldCents}` : ""}`
  const textDateClass = `${meta.contentType === "timestamp" ? ` ${classes.textFieldDate}` : ""}`
  if (
    !meta.modifiable ||
    (typeof entity[field] !== "string" &&
      meta.contentType !== "cents" &&
      meta.contentType !== "timestamp")
  ) {
    const rendered = (meta.render || ((v) => `${v}`))(entity[field], entity)
    return typeof rendered === "string" ? (
      <TextField
        size={"small"}
        inputProps={{
          classes: { underline: classes.noBorderBottom },
          className: `${classes.textFieldReadOnly}${textSizeClass}`,
        }}
        value={rendered}
        label={meta.name}
        variant={"standard"}
        className={"no-border-at-all"}
        disabled
      />
    ) : (
      rendered
    )
  }
  if (meta.contentType === "timestamp") {
    return (
      <MuiPickersUtilsProvider utils={DateFnsUtils}>
        <KeyboardDatePicker
          style={{ margin: 0 }}
          disableToolbar
          size={"small"}
          inputVariant={"outlined"}
          inputProps={{ className: `${classes.textFieldMutable}${textSizeClass}${textDateClass}` }}
          variant={"inline"}
          format="MM/dd/yyyy"
          margin="normal"
          label={meta.name}
          autoFocus={!!focus}
          value={valueAsDate}
          onChange={(d) => setValueAsDate(d)}
          onBlur={onBlur}
          onFocus={onFocus}
        />
      </MuiPickersUtilsProvider>
    )
  }

  const displayValue = meta.contentType === "cents" ? Number(realValue) / 100 : realValue
  return (
    <TextField
      size={"small"}
      label={toSentenceCase(meta.name)}
      inputProps={{ className: `${classes.textFieldMutable}${textSizeClass}${textCentsClass}` }}
      variant={"outlined"}
      InputProps={{
        startAdornment:
          meta.contentType === "cents" ? <InputAdornment position="start">$</InputAdornment> : "",
      }}
      value={displayValue}
      autoFocus={!!focus}
      onBlur={onBlur}
      onFocus={onFocus}
      onChange={(e) => {
        if (disabled) {
          return
        }
        const newValue =
          meta.contentType === "cents" ? `${Number(e.target.value) * 100}` : e.target.value
        setRealValue(newValue)
        const entityMutable = { ...entity }
        entityMutable[fieldAny] = (newValue as unknown) as T[K]
        onUpdate && onUpdate(entity, entityMutable)
      }}
    />
  )
}
