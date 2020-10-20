import { asField, Entity } from "../../entity/entity"
import { toSentenceCase } from "../../lib/text/text"
import { TextField, Theme } from "@material-ui/core"
import React, { ReactElement, useState } from "react"
import { makeStyles } from "@material-ui/core/styles"

const useStyles = makeStyles((theme: Theme) => ({
  textFieldReadOnly: {
    color: theme.palette.text.primary,
  },
  underline: {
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
}: {
  entity: T
  field: K
  onUpdate?: (prev: T, next: T) => void
  focus?: boolean
  disabled?: boolean
}): ReactElement {
  const classes = useStyles()
  const field = asField(entity, fieldAny)
  const [value, setValue] = useState<string>(`${entity[field]}`)
  const meta = entity.meta.fields[field]
  if (!meta.modifiable || typeof entity[field] !== "string") {
    const rendered = (meta.render || ((v) => `${v}`))(entity[field], entity)
    return typeof rendered === "string" ? (
      <TextField
        size={"small"}
        inputProps={{
          classes: { underline: classes.underline },
          className: classes.textFieldReadOnly,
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
  console.log("auto-focus:", !!focus)
  return (
    <TextField
      size={"small"}
      label={toSentenceCase(meta.name)}
      variant={"outlined"}
      value={value}
      autoFocus={!!focus}
      onChange={(e) => {
        if (disabled) {
          return
        }
        setValue(e.target.value)
        const entityMutable = { ...entity }
        entityMutable[fieldAny] = (e.target.value as unknown) as T[K]
        onUpdate && onUpdate(entity, entityMutable)
      }}
    />
  )
}
