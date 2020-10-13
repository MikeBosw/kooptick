import { asStringField, Entity } from "../../entity/entity"
import { toSentenceCase } from "../../lib/text/text"
import { TextField } from "@material-ui/core"
import React, { ReactElement, useState } from "react"

export default function EntityFieldView<T extends Entity<T>, K extends keyof T>({
  entity,
  field: fieldAny,
  onUpdate,
}: {
  entity: T
  field: K
  onUpdate: (entity: T) => void
}): ReactElement {
  const field = asStringField(entity, fieldAny)
  const [value, setValue] = useState<string>(`${entity[field]}`)
  return (
    <TextField
      label={toSentenceCase(entity.meta.fields[field].name)}
      variant={"standard"}
      value={value}
      onChange={(e) => {
        setValue(e.target.value)
        const entityMutable = { ...entity }
        if (typeof entityMutable[field] === "string") {
          entityMutable[fieldAny] = (e.target.value as unknown) as T[K]
        }
        onUpdate(entityMutable)
      }}
    />
  )
}
