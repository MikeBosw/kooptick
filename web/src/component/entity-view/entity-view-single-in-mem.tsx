import React, { MutableRefObject, ReactElement, useEffect, useRef, useState } from "react"
import { Card, CardContent } from "@material-ui/core"
import { Entity, EntityField, EntityMeta } from "../../entity/entity"
import Wrap from "../wrap"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import EntityFieldViewInMem from "./entity-field-view-in-mem"

// This thing never worked because of some react thing where updating the entity causes a full
// tear-down and rebuild of every input element, which apart from being terrible for performance
// means that the user is unable to type more than one letter into a field without having to click
// again on (or in whichever way put focus on) that field. Somehow fixable but not worth the time.

export default function EntityViewSingleInMem<T extends Entity<T>, P extends Entity<P> = T>({
  factory,
  fields,
  embed,
  squish,
  meta,
  horizontal,
}: {
  factory: () => T
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  embed?: boolean
  key?: unknown
  horizontal?: boolean
  squish?: boolean
}): ReactElement {
  const [entity] = useState(factory())
  const [entityEdited, setEntityEdited] = useState({ ...entity })
  const [fieldInFocus] = useState<{
    field?: EntityField<T>
    selection?: {
      start: number | null
      end: number | null
      direction: "forward" | "backward" | "none" | null
    }
  }>({})
  const [needToFocus, setNeedToFocus] = useState(false)
  const fieldInputRefByName = new Map<
    EntityField<T>,
    MutableRefObject<HTMLInputElement | undefined>
  >(Array.from(fields.map((f) => [f, useRef()])))
  useEffect(() => {
    if (!needToFocus) {
      return
    }
    console.log("will focus imminently")
    setNeedToFocus(false)
    const fieldToFocus = fieldInFocus?.field
    if (!fieldToFocus) {
      console.log("there was no field to focus")
      return
    }
    const input = fieldInputRefByName.get(fieldToFocus)?.current
    const selection = fieldInFocus?.selection
    if (!input) {
      console.log("could not focus field", fieldToFocus, "because there was no input ref")
      return
    }
    const t = setTimeout(() => {
      console.log("setting focus to field", fieldToFocus, "using ref", input)
      input.focus()
      if (!selection) {
        return
      }
      input.selectionStart = selection.start
      input.selectionEnd = selection.end
      input.selectionDirection = selection.direction
    }, 0)
    console.log("focus scheduled...")
    return () => {
      clearTimeout(t)
      console.log("focus cancelled")
    }
  }, [needToFocus])
  return (
    <Wrap
      when={!embed}
      wrapper={({ children }) => (
        <Card>
          <CardContent>{children}</CardContent>
        </Card>
      )}
    >
      <Wrap
        wrapper={({ children }) =>
          horizontal ? (
            <Gh squish={!!squish}>{children}</Gh>
          ) : squish ? (
            <Gv>{children}</Gv>
          ) : (
            <Gv spacious>{children}</Gv>
          )
        }
      >
        {fields.map((field: EntityField<T>) => {
          const renderReal = meta.fields[field]?.render
          const renderFallback = (v: unknown) => `${v}`
          return (
            <Gh key={`${field}`}>
              <EntityFieldViewInMem
                field={field}
                initValue={entityEdited[field]}
                entityMeta={meta}
                render={renderReal ? (v) => renderReal(v, entityEdited) : renderFallback}
                squish={horizontal || squish}
                onUpdate={(value) => {
                  console.log("new value for field", field, "is", value)
                  const mutable = { ...entityEdited }
                  mutable[field] = value

                  // here is where things get weird.
                  // we lose field focus when state gets updated.
                  // make sure we restore focus.
                  setNeedToFocus(true)
                  setEntityEdited(mutable)
                }}
                onSelect={() => {
                  const input = fieldInputRefByName.get(field)?.current
                  fieldInFocus.field = field
                  fieldInFocus.selection = {
                    start: input ? input.selectionStart : null,
                    end: input ? input.selectionEnd : null,
                    direction: input ? input.selectionDirection : null,
                  }
                  console.log("set selection state of field", field, "to", fieldInFocus.selection)
                }}
                onBlur={() => {
                  if (field !== fieldInFocus.field) {
                    return
                  }
                  const input = fieldInputRefByName.get(field)?.current
                  console.log(
                    field,
                    "lost focus; selection was:",
                    input?.selectionStart,
                    input?.selectionEnd
                  )
                }}
                inputRef={fieldInputRefByName.get(field)}
              />
            </Gh>
          )
        })}
      </Wrap>
    </Wrap>
  )
}
