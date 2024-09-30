import { Entity, EntityField, FieldMeta } from "../../entity/entity"
import { joinTheTruthy, NUMBER_WITH_HUNDREDTHS, toSentenceCase } from "../../lib/text/text"
import {
  FormControl,
  FormControlLabel,
  FormLabel,
  InputAdornment,
  Radio,
  RadioGroup,
  TextField,
  Theme,
} from "@mui/material"
import React, { MutableRefObject, ReactElement, ReactNode } from "react"
import makeStyles from "@mui/styles/makeStyles"
import { DatePicker } from "@mui/x-date-pickers"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider"
import { moneyToCents } from "../../lib/money/money"
import styles from "../../styles/Common.module.css"
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment"
import { Moment } from "moment"
import { getAdornment } from "../../lib/money/currency"
import { useDefaultInvoiceCurrency } from "../../lib/data/i18n-ops"
import Gh from "../grid/gh"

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
    width: theme.spacing(20),
  },
  textFieldSmallerText: {
    fontSize: theme.typography.body2.fontSize,
    width: theme.spacing(30),
  },
  textFieldImmutable: {
    left: theme.spacing(1.5),
    width: `calc(100% + ${theme.spacing(1.5)})`,
  },
  textLabelEnabled: {
    color: "rgba(0, 0, 0, 0.54)",
  },
  textLabelShrink: {
    transform: "translate(0, 1.5px) scale(0.75)",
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

export function BooleanEntityFieldView<
  T extends Entity<T>,
  K extends keyof T & EntityField<T>
>(props: {
  meta: FieldMeta<T, K>
  value: boolean | string
  setValue: (v: boolean) => void
  disabled?: boolean
}): ReactElement {
  const { meta, value, setValue, disabled } = props
  const classes = useStyles()
  // display a radio button to toggle between true and false, described as Yes and No:
  return (
    <div style={{ marginLeft: "-0.375em" }}>
      <FormControl>
        <FormLabel className={joinTheTruthy([classes.textLabelEnabled, classes.textLabelShrink])}>
          {meta.name}
        </FormLabel>
        <RadioGroup>
          <Gh>
            <div style={{ width: "0.625em" }} />
            <FormControlLabel
              value={"true"}
              control={
                <Radio
                  size={"small"}
                  checked={value === true || value === "true"}
                  onChange={() => setValue(true)}
                  disabled={disabled}
                  color={"primary"}
                />
              }
              label={"Yes"}
              componentsProps={{ typography: { variant: "body2" } }}
            />
            <FormControlLabel
              value={"false"}
              control={
                <Radio
                  size={"small"}
                  checked={value === false || value === "false"}
                  onChange={() => setValue(false)}
                  disabled={disabled}
                  color={"primary"}
                />
              }
              label={"No"}
              componentsProps={{ typography: { variant: "body2" } }}
            />
          </Gh>
        </RadioGroup>
      </FormControl>
    </div>
  )
}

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
  const { data: currency } = useDefaultInvoiceCurrency()
  const adornment = currency && getAdornment(currency)
  return (
    <NumericEntityFieldView
      {...props}
      scaleFromRendering={moneyToCents}
      className={classes.textFieldCents}
      startAdornment={
        !!adornment?.start.symbol && (
          <InputAdornment position={"start"}>{adornment.start.symbol}</InputAdornment>
        )
      }
      endAdornment={
        !!adornment?.end.symbol && (
          <InputAdornment position={"end"}>{adornment.end.symbol}</InputAdornment>
        )
      }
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
      scaleFromRendering={moneyToCents /* same scale as percent, works; hacky; oh well */}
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
    <LocalizationProvider dateAdapter={AdapterMoment}>
      <DatePicker
        className={classes.datePicker}
        label={meta.name}
        showToolbar={false}
        inputFormat="MM/DD/YYYY"
        InputProps={{
          className: joinTheTruthy([classes.textFieldMutable, classes.textFieldSmallerText]),
        }}
        renderInput={(props) => {
          const { className, ...rest } = props
          return (
            <TextField
              variant={"outlined"}
              size={"small"}
              margin={"normal"}
              style={{ color: "red" }}
              className={joinTheTruthy([classes.textFieldDate, className])}
              {...rest}
            />
          )
        }}
        value={new Date(value)}
        onChange={(d: Moment | null) => {
          if (!d) {
            return
          }
          setValue(d.toDate().getTime())
        }}
        disabled={disabled}
      />
    </LocalizationProvider>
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
        <FormLabel className={joinTheTruthy([classes.textLabelEnabled, classes.textLabelShrink])}>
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
  } else if (contentType === "boolean") {
    return (
      <BooleanEntityFieldView
        meta={meta}
        value={value as unknown as boolean | string}
        setValue={(value) => setValue(value as unknown as T[K])}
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
