import React, { MouseEventHandler } from "react"
import Dialog from "@material-ui/core/Dialog"
import DialogActions from "@material-ui/core/DialogActions"
import DialogContent from "@material-ui/core/DialogContent"
import DialogTitle from "@material-ui/core/DialogTitle"
import Slide from "@material-ui/core/Slide"
import { TransitionProps } from "@material-ui/core/transitions"
import ContainedTextButton from "../contained-text-button"
import { Warning } from "@material-ui/icons"
import Gh from "../grid/gh"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Gv from "../grid/gv"

const useStyles = makeStyles((theme: Theme) => ({
  warning: {
    color: theme.palette.warning.main,
  },
  confirmationText: {
    color: theme.palette.text.secondary,
    fontSize: theme.typography.body1.fontSize,
    marginBottom: theme.spacing(),
  },
}))

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children?: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />
})

const Confirm: React.FunctionComponent<{
  open: boolean
  onConfirm: MouseEventHandler
  onCancel: MouseEventHandler
  title: string
  canConfirm?: boolean
  warning?: boolean
}> = ({ title, children, open, onConfirm, onCancel, warning, canConfirm }) => {
  const classes = useStyles()
  return (
    <div>
      <Dialog
        open={open}
        TransitionComponent={Transition}
        onClose={onCancel}
        style={{ maxHeight: "calc(100vh - 50px)" }}
        keepMounted
      >
        <DialogTitle>
          {warning ? (
            <Gh spread>
              <div style={{ paddingBottom: "8px" }}>{title}</div>
              <Warning className={classes.warning} />
            </Gh>
          ) : (
            title
          )}
        </DialogTitle>
        <DialogContent>
          <div className={classes.confirmationText}>
            <Gv spacious>
              {(Array.isArray(children) ? children : [children]).map((c, i) => {
                return <span key={i}>{c}</span>
              })}
            </Gv>
          </div>
        </DialogContent>
        <DialogActions>
          <ContainedTextButton onClick={onCancel} color="primary">
            Cancel
          </ContainedTextButton>
          <ContainedTextButton
            onClick={onConfirm}
            color="secondary"
            disabled={canConfirm === false}
          >
            OK
          </ContainedTextButton>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default Confirm
