import React from "react"
import ContainedIconButton from "./contained-icon-button"
import { Clear, Done, Edit } from "@material-ui/icons"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"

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
}))

const EditClearWidget: React.FunctionComponent<{
  isEditing: boolean
  erroneous?: boolean
  onBeginToEdit: () => void
  onSave: () => void
  onClear: () => void
}> = ({ isEditing, erroneous, onBeginToEdit, onSave, onClear }) => {
  const classes = useStyles()
  return (
    <div className={classes.valuationButtons}>
      <ContainedIconButton
        color={"secondary"}
        disabled={isEditing && erroneous}
        onClick={isEditing ? onSave : onBeginToEdit}
      >
        {isEditing ? <Done fontSize={"small"} /> : <Edit fontSize={"small"} />}
      </ContainedIconButton>
      &nbsp;
      <ContainedIconButton
        color={"default"}
        className={classes.undoButton}
        disabled={!isEditing}
        onClick={onClear}
      >
        <Clear fontSize={"small"} />
      </ContainedIconButton>
    </div>
  )
}

export default EditClearWidget
