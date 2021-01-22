import React, { CSSProperties } from "react"
import ContainedIconButton from "./contained-icon-button"
import { Delete, Done, Edit, Undo } from "@material-ui/icons"

import { makeStyles } from "@material-ui/core/styles"
import { Fade, Theme } from "@material-ui/core"
import Gh from "./grid/gh"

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

const DeleteButtonSpacer: React.FunctionComponent<{ wee: boolean }> = ({ wee }) => {
  const classes = useStyles()
  return (
    <ContainedIconButton wee={wee} disabled={true} className={classes.deleteButton} hidden>
      <Delete fontSize={"small"} />
    </ContainedIconButton>
  )
}

const DatumActionWidget: React.FunctionComponent<{
  isEditing: boolean
  disabled?: boolean
  erroneous?: boolean
  onBeginToEdit: () => void
  onSave: () => void
  onCancel: () => void
  onDelete?: () => void
  alwaysFullSize?: boolean
  wee?: boolean
  style?: CSSProperties
}> = ({
  isEditing,
  disabled,
  erroneous,
  onBeginToEdit,
  onSave,
  onCancel,
  onDelete,
  alwaysFullSize,
  wee,
  style,
}) => {
  const classes = useStyles()
  return (
    <span style={style}>
      <Gh right squish>
        {alwaysFullSize && !onDelete && <span>&nbsp;</span>}
        {alwaysFullSize && !onDelete && <DeleteButtonSpacer wee={!!wee} />}
        <Fade in={isEditing}>
          <div>
            <ContainedIconButton
              wee={wee}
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
          wee={wee}
          color={"secondary"}
          disabled={disabled || (isEditing && erroneous)}
          onClick={isEditing ? onSave : onBeginToEdit}
        >
          {isEditing ? <Done fontSize={"small"} /> : <Edit fontSize={"small"} />}
        </ContainedIconButton>
        {onDelete && <span>&nbsp;</span>}
        {onDelete && (
          <ContainedIconButton
            wee={wee}
            disabled={disabled}
            color={"secondary"}
            className={classes.deleteButton}
            onClick={onDelete}
          >
            <Delete fontSize={"small"} />
          </ContainedIconButton>
        )}
      </Gh>
    </span>
  )
}

export default DatumActionWidget
