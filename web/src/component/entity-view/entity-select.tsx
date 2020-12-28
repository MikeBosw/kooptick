import React, { ReactElement, useEffect, useState } from "react"
import { Typography } from "@material-ui/core"
import { makeStyles } from "@material-ui/styles"
import { Entity, EntityField, EntityMeta } from "../../entity/entity"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import EntityView from "./entity-view"
import ContainedTextButton from "../contained-text-button"
import { BasicTableProps } from "../basic-table/basic-table"

const useStyles = makeStyles(() => ({
  zero: {
    width: 0,
    height: 0,
    display: "none",
  },
  allowOverflow: {
    overflow: "visible",
  },
  invisible: {
    visibility: "hidden",
  },
  translucent: {
    opacity: 0.25,
  },
  selectEntitiesTable: {},
}))

const EntitySelect = <T extends Entity<T>>(props: {
  meta: EntityMeta<T>
  fields: readonly EntityField<T>[]
  entities: readonly T[]
  onSave: (selection: readonly T[]) => void
  isSaving: boolean
  obscured: boolean
  verb?: string
  onCancel?: () => void
  minimalist?: boolean
}): ReactElement => {
  const { fields, isSaving, meta, onSave, entities, verb, onCancel, obscured, minimalist } = props
  const classes = useStyles()
  const [selection, setSelection] = useState<readonly T[]>([])
  const [frozenVerb, setFrozenVerb] = useState<{ oldVerb: string | undefined } | undefined>()
  useEffect(() => {
    if (obscured) {
      const t = setTimeout(() => {
        setSelection([])
        setFrozenVerb(undefined)
      }, 500)
      return () => clearTimeout(t)
    }
  }, [obscured])

  if (!entities.length) {
    return <span />
  }

  return (
    <Gv>
      {!minimalist && (
        <Gh>
          <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
            Which {meta.words.plural} would you like to{" "}
            {(frozenVerb ? frozenVerb.oldVerb : verb) || "include"}?
          </Typography>
        </Gh>
      )}
      {!minimalist && (
        <Gh spread>
          <Gh>
            <span />
          </Gh>
          <Gh>
            <ContainedTextButton
              onClick={() => {
                setFrozenVerb({ oldVerb: verb })
                onSave(selection)
              }}
              color={"secondary"}
              disabled={selection.length === 0 || isSaving}
            >
              {(frozenVerb ? frozenVerb.oldVerb : verb) || "Save"}
            </ContainedTextButton>
            {onCancel && (
              <ContainedTextButton
                onClick={() => {
                  setSelection([])
                  onCancel()
                }}
                color={"primary"}
              >
                Cancel
              </ContainedTextButton>
            )}
          </Gh>
        </Gh>
      )}
      <EntityView<T, readonly T[]>
        useStream={() => ({ data: entities, loading: false })}
        getEntities={() => entities}
        fields={fields}
        meta={meta}
        embed
        selectionState={[selection, setSelection]}
        tableProps={{
          tableBodyClass: classes.selectEntitiesTable,
          lockSort: true,
          dense: !!minimalist,
          noHeader: !!minimalist,
          selectableRows: !minimalist,
          onRowClick:
            (minimalist || undefined) &&
            ((selection) => {
              onSave([selection])
            }),
        }}
      />
    </Gv>
  )
}

export default EntitySelect
