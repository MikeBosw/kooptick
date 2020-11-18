import React from "react"
import ContainedIconButton from "./contained-icon-button"
import { Delete, Done, Edit, Undo } from "@material-ui/icons"

import { makeStyles } from "@material-ui/core/styles"
import { Fade, Theme } from "@material-ui/core"
import Gh from "../grid/gh"

const useStyles = makeStyles((theme: Theme) => ({
  valuationButtons: {},
  saveButton: {
    color: theme.palette.secondary.dark,
  },
  undoButton: {
    background: "rgb(50, 50, 50)",
    color: "white",
    "&:hover": {
      background: "black",
      color: "white",
    },
  },
  deleteButton: {},
}))

const DatumActionWidget: React.FunctionComponent<{
  isEditing: boolean
  disabled?: boolean
  erroneous?: boolean
  onBeginToEdit: () => void
  onSave: () => void
  onCancel: () => void
  onDelete?: () => void
}> = ({ isEditing, disabled, erroneous, onBeginToEdit, onSave, onCancel, onDelete }) => {
  const classes = useStyles()
  return (
    <Gh right squish>
      <Fade in={isEditing}>
        <div>
          <ContainedIconButton
            color={"default"}
            className={classes.undoButton}
            disabled={disabled || !isEditing}
            onClick={onCancel}
          >
            <Undo fontSize={"small"} />
          </ContainedIconButton>
        </div>
      </Fade>
      &nbsp;
      <ContainedIconButton
        color={"secondary"}
        disabled={disabled || (isEditing && erroneous)}
        onClick={isEditing ? onSave : onBeginToEdit}
      >
        {isEditing ? <Done fontSize={"small"} /> : <Edit fontSize={"small"} />}
      </ContainedIconButton>
      {onDelete && <span>&nbsp;</span>}
      {onDelete && (
        <ContainedIconButton
          disabled={disabled}
          color={"secondary"}
          className={classes.deleteButton}
          onClick={onDelete}
        >
          <Delete fontSize={"small"} />
        </ContainedIconButton>
      )}
    </Gh>
  )
}

export default DatumActionWidget
