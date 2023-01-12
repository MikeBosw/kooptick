import { Entity, EntityField, FieldMeta } from "../../entity/entity"
import { NUMBER_WITH_HUNDREDTHS, joinTheTruthy, toSentenceCase } from "../../lib/text/text"
import { FormControl, FormLabel, InputAdornment, TextField, Theme } from "@material-ui/core"
import React, { MutableRefObject, ReactElement, ReactNode } from "react"
import { makeStyles } from "@material-ui/core/styles"
import { KeyboardDatePicker, MuiPickersUtilsProvider } from "@material-ui/pickers"
import DateFnsUtils from "@date-io/date-fns"
import { dollarsToCents } from "../../lib/money/money"
import styles from "../../styles/Common.module.css"
import Gv from "../grid/gv"
import Gh from "../grid/gh"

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
  textFieldImmutable: {
    left: theme.spacing() * 1.5,
    width: `calc(100% + ${theme.spacing() * 1.5}px)`,
  },
  textLabelEnabled: {
    color: "rgba(0, 0, 0, 0.54)",
  },
  root: {
    background: "pink",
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
}))

export function TextEntityFieldView<
  T extends Entity<T>,
  K extends keyof T & EntityField<T>
>(props: {
  meta: FieldMeta<T, K>
  value: string
  setValue: (v: string) => void
  valueRendered: string | ReactElement
  setValueRendered: (v: string) => void
  getValueError?: (v: string) => string | undefined
  disabled?: boolean
  inputRef?: MutableRefObject<HTMLInputElement | undefined>
  onBlur?: () => void
}): ReactElement {
  const {
    meta,
    disabled,
    value,
    setValue,
    valueRendered,
    setValueRendered,
    inputRef,
    onBlur,
    getValueError,
  } = props
  const classes = useStyles()
  return (
    <TextField
      size={"small"}
      label={toSentenceCase(meta.name)}
      inputProps={{
        className: joinTheTruthy([classes.textFieldMutable, classes.textFieldSmallerText]),
      }}
      variant={"outlined"}
      value={valueRendered}
      placeholder={meta.suggestedValue ? `${meta.suggestedValue}` : ""}
      inputRef={inputRef}
      onBlur={onBlur}
      helperText={getValueError && (getValueError(`${valueRendered}`) || " ")}
      error={!!(getValueError && getValueError(`${valueRendered}`))}
      onChange={(e) => {
        if (disabled) {
          return
        }
        const oldValue = value
        const newValueRendered = e.target.value
        const newValue = newValueRendered.trim()
        if (newValue !== oldValue) {
          setValue(newValue)
        }
        // we may not update the real value, but definitely allow whitespace-only changes in editor
        setValueRendered(newValueRendered)
        return
      }}
    />
  )
}

export function NumericEntityFieldView<
  T extends Entity<T>,
  K extends keyof T & EntityField<T>
>(props: {
  meta: FieldMeta<T, K>
  value: number
  setValue: (v: number) => void
  valueRendered: string | ReactElement
  setValueRendered: (v: string) => void
  scaleFromRendering: (v: number) => number
  disabled?: boolean
  startAdornment?: ReactNode
  endAdornment?: ReactNode
  className?: string
}): ReactElement {
  const {
    meta,
    disabled,
    value,
    setValue,
    valueRendered,
    setValueRendered,
    startAdornment,
    endAdornment,
    scaleFromRendering,
    className,
  } = props
  const classes = useStyles()
  return (
    <TextField
      size={"small"}
      label={toSentenceCase(meta.name)}
      inputProps={{
        className: joinTheTruthy([
          classes.textFieldMutable,
          classes.textFieldSmallerText,
          className,
        ]),
      }}
      variant={"outlined"}
      InputProps={{
        startAdornment,
        endAdornment,
      }}
      value={valueRendered}
      onChange={(e) => {
        if (disabled) {
          return
        }
        const newValueRendered = e.target.value
        const newValue = scaleFromRendering(Number(newValueRendered))
        if (!newValueRendered.match(NUMBER_WITH_HUNDREDTHS)) {
          // no error, just block this change. for example, z5abc or 0.0.3
          return
        }
        setValueRendered(newValueRendered)
        if (newValueRendered === ".") {
          // legitimate for editing, but let's make the real value "0" instead of NaN
          setValue(0)
          return
        }
        if (newValue !== value) {
          setValue(newValue)
        }
      }}
    />
  )
}

export function DollarEntityFieldView<
  T extends Entity<T>,
  K extends keyof T & EntityField<T>
>(props: {
  meta: FieldMeta<T, K>
  value: number
  setValue: (v: number) => void
  valueRendered: string | ReactElement
  setValueRendered: (v: string) => void
  disabled?: boolean
}): ReactElement {
  const classes = useStyles()
  return (
    <NumericEntityFieldView
      {...props}
      scaleFromRendering={dollarsToCents}
      className={classes.textFieldCents}
      startAdornment={<InputAdornment position={"start"}>$</InputAdornment>}
    />
  )
}

export function PercentEntityFieldView<
  T extends Entity<T>,
  K extends keyof T & EntityField<T>
>(props: {
  meta: FieldMeta<T, K>
  value: number
  setValue: (v: number) => void
  valueRendered: string | ReactElement
  setValueRendered: (v: string) => void
  disabled?: boolean
}): ReactElement {
  return (
    <NumericEntityFieldView
      {...props}
      scaleFromRendering={dollarsToCents /* same scale as percent, works; hacky; oh well */}
      endAdornment={<InputAdornment position={"end"}>%</InputAdornment>}
    />
  )
}

export function DateEntityFieldView<
  T extends Entity<T>,
  K extends keyof T & EntityField<T>
>(props: {
  meta: FieldMeta<T, K>
  value: T[K] & number
  setValue: (v: number) => void
  disabled?: boolean
}): ReactElement {
  const { meta, setValue, value, disabled } = props
  const classes = useStyles()
  return (
    <MuiPickersUtilsProvider utils={DateFnsUtils}>
      <KeyboardDatePicker
        style={{ margin: 0 }}
        disableToolbar
        size={"small"}
        inputVariant={"outlined"}
        inputProps={{
          className: joinTheTruthy([
            classes.textFieldMutable,
            classes.textFieldSmallerText,
            classes.textFieldDate,
          ]),
        }}
        variant={"inline"}
        format="MM/dd/yyyy"
        margin="normal"
        label={meta.name}
        value={new Date(value)}
        onChange={(d) => {
          if (!d) {
            return
          }
          setValue(d.getTime())
        }}
        disabled={disabled}
      />
    </MuiPickersUtilsProvider>
  )
}

export function ImmutableEntityFieldView<T extends Entity<T>, K extends keyof T & EntityField<T>>({
  meta,
  value,
}: {
  meta: FieldMeta<T, K>
  value: string | ReactElement
}): ReactElement {
  const classes = useStyles()
  if (typeof value === "string") {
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
        label={meta.name}
        variant={"standard"}
        className={joinTheTruthy(["no-border-at-all", classes.textFieldImmutable])}
        disabled
      />
    )
  } else {
    return (
      <FormControl className={classes.textFieldImmutable}>
        <FormLabel className={joinTheTruthy([classes.textLabelEnabled, "MuiInputLabel-shrink"])}>
          {meta.name}
        </FormLabel>
        {value}
      </FormControl>
    )
  }
}

export function EntityFieldViewV3<T extends Entity<T>, K extends keyof T & EntityField<T>>({
  meta,
  value,
  setValue,
  valueRendered,
  setValueRendered,
  disabled,
}: {
  meta: FieldMeta<T, K>
  value: unknown
  setValue: (v: T[K]) => void
  valueRendered: string | ReactElement
  setValueRendered: (v: string) => void
  disabled?: boolean
}): ReactElement {
  if (!meta.modifiable || meta.contentType === "complex") {
    return <ImmutableEntityFieldView meta={meta} value={valueRendered} />
  }
  const contentType = meta.contentType || "text"
  if (contentType === "text") {
    return (
      <TextEntityFieldView
        meta={meta}
        value={value as unknown as string}
        setValue={(value) => setValue(value as unknown as T[K])}
        valueRendered={valueRendered}
        setValueRendered={setValueRendered}
        disabled={disabled}
      />
    )
  } else if (contentType === "cents") {
    return (
      <DollarEntityFieldView
        meta={meta}
        value={value as unknown as number}
        setValue={(value) => setValue(value as unknown as T[K])}
        valueRendered={valueRendered}
        setValueRendered={setValueRendered}
        disabled={disabled}
      />
    )
  } else if (contentType === "timestamp") {
    return (
      <DateEntityFieldView
        meta={meta}
        value={value as unknown as number & T[K]}
        setValue={(value) => setValue(value as unknown as T[K])}
        disabled={disabled}
      />
    )
  } else if (contentType === "numeric") {
    if (meta.contentFormat === "percentage") {
      return (
        <PercentEntityFieldView
          meta={meta}
          value={value as unknown as number}
          setValue={(value) => setValue(value as unknown as T[K])}
          valueRendered={valueRendered}
          setValueRendered={setValueRendered}
          disabled={disabled}
        />
      )
    } else {
      return (
        <NumericEntityFieldView
          meta={meta}
          value={value as unknown as number}
          setValue={(value) => setValue(value as unknown as T[K])}
          valueRendered={valueRendered}
          setValueRendered={setValueRendered}
          disabled={disabled}
          scaleFromRendering={(v) => v}
        />
      )
    }
  }
  return <ImmutableEntityFieldView meta={meta} value={valueRendered} />
}
