import { Entity, EntityField, EntityMeta } from "../../entity/entity"
import { toSentenceCase } from "../../lib/text/text"
import { InputAdornment, TextField, Theme } from "@mui/material"
import React, { MutableRefObject, ReactElement, useState } from "react"
import makeStyles from "@mui/styles/makeStyles"
import { DatePicker } from "@mui/x-date-pickers"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider"
import { moneyToCents } from "../../lib/money/money"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import { getAdornment } from "../../lib/money/currency"
import { useDefaultInvoiceCurrency } from "../../lib/data/i18n-ops"

const useStyles = makeStyles((theme: Theme) => ({
  datePicker: {
    margin: 0,
  },
  textFieldReadOnly: {
    color: theme.palette.text.primary,
  },
  textFieldMutable: {},
  textFieldCents: {
    width: theme.spacing(7),
  },
  textFieldDate: {
    width: theme.spacing(10),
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

export default function EntityFieldViewInMem<T extends Entity<T>, K extends keyof T>({
  entityMeta,
  field,
  initValue,
  render,
  onUpdate,
  disabled,
  squish,
  onBlur,
  onFocus,
  onSelect,
  inputRef,
}: {
  entityMeta: EntityMeta<T>
  field: EntityField<T>
  initValue: T[EntityField<T>]
  render: (value: T[EntityField<T>]) => ReactElement | string
  onUpdate?: (next: T[EntityField<T>]) => void
  disabled?: boolean
  squish?: boolean
  onBlur?: () => void
  onFocus?: () => void
  onSelect?: () => void
  inputRef?: MutableRefObject<unknown>
}): ReactElement {
  const classes = useStyles()
  const { data: currency } = useDefaultInvoiceCurrency()
  const meta = entityMeta.fields[field]
  const isCents = meta.contentType === "cents"
  const initialDisplayValue = isCents ? Number(initValue) / 100 : initValue
  const [displayValue, setDisplayValue] = useState<string | undefined>(undefined)
  const [valueAsDate, setValueAsDate] = useState<Date | null>(
    meta.contentType === "timestamp" ? new Date(Number(initValue)) : null
  )
  const textSizeClass = `${squish ? ` ${classes.textFieldSmallerText}` : ""}`
  const textCentsClass = `${isCents ? ` ${classes.textFieldCents}` : ""}`
  const textDateClass = `${meta.contentType === "timestamp" ? ` ${classes.textFieldDate}` : ""}`
  if (
    !meta.modifiable ||
    (typeof initValue !== "string" &&
      meta.contentType !== "cents" &&
      meta.contentType !== "timestamp")
  ) {
    const rendered = render(initValue)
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
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          className={classes.datePicker}
          showToolbar={false}
          InputProps={{
            size: "small",
            className: `${classes.textFieldMutable}${textSizeClass}${textDateClass}`,
          }}
          renderInput={(props) => (
            <TextField
              variant={"outlined"}
              label={meta.name}
              margin={"normal"}
              onBlur={onBlur}
              onFocus={onFocus}
              {...props}
            />
          )}
          inputFormat="MM/dd/yyyy"
          value={valueAsDate}
          onChange={(d) => {
            setValueAsDate(d)
            emitNewValue(d)
          }}
        />
      </LocalizationProvider>
    )
  }

  function emitNewValue(newValue: unknown) {
    onUpdate && onUpdate(newValue as T[EntityField<T>])
  }

  const displayValueOrDefault = displayValue === undefined ? initialDisplayValue : displayValue
  const adornment = currency && getAdornment(currency)
  return (
    <TextField
      size={"small"}
      label={toSentenceCase(meta.name)}
      inputProps={{ className: `${classes.textFieldMutable}${textSizeClass}${textCentsClass}` }}
      variant={"outlined"}
      InputProps={{
        startAdornment:
          isCents && adornment?.start.symbol ? (
            <InputAdornment position="start">{adornment.start.symbol}</InputAdornment>
          ) : (
            ""
          ),
        endAdornment:
          isCents && adornment?.end.symbol ? (
            <InputAdornment position="end">{adornment.end.symbol}</InputAdornment>
          ) : (
            ""
          ),
      }}
      value={displayValueOrDefault}
      inputRef={inputRef}
      onFocus={onFocus}
      onBlur={onBlur}
      onSelect={onSelect}
      onChange={(e) => {
        if (disabled) {
          return
        }
        const value = e.target.value
        if (!isCents) {
          // then this is a text field
          if (value.trim() !== `${displayValueOrDefault}`.trim()) {
            emitNewValue(value.trim() as unknown as T[K])
          } else {
            // don't update the real value, but definitely allow such changes in the editor
          }
          setDisplayValue(value)
          return
        }
        if (value === ".") {
          setDisplayValue(value)
          return
        }
        if (!value.match(/^-?[0-9]*[.]?[0-9]*$/)) {
          // no error, just block this change. for example, z5abc or 0.0.3
          return
        }
        setDisplayValue(value)
        if (moneyToCents(Number(value)) !== moneyToCents(Number(displayValue))) {
          emitNewValue(Math.round(Number(value) * 100) as unknown as T[K])
        }
      }}
    />
  )
}
