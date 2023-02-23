import React, { MouseEventHandler } from "react"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogContentText from "@mui/material/DialogContentText"
import DialogTitle from "@mui/material/DialogTitle"
import Slide from "@mui/material/Slide"
import { TransitionProps } from "@mui/material/transitions"
import { Warning } from "@mui/icons-material"

import makeStyles from "@mui/styles/makeStyles"
import { Theme } from "@mui/material"
import Gh from "../grid/gh"
import Gv from "../grid/gv"
import ContainedTextButton from "../contained-text-button"

const useStyles = makeStyles((theme: Theme) => ({
  warning: {
    color: theme.palette.warning.main,
  },
}))

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children?: React.ReactElement },
  ref: React.Ref<unknown>
) {
  const { children, ...rest } = props
  return (
    <Slide direction="up" ref={ref} {...rest}>
      <div>{children}</div>
    </Slide>
  )
})

const Announce: React.FunctionComponent<{
  open: boolean
  onClose: MouseEventHandler
  title: string
  warning?: boolean
  closeButtonText?: string
}> = ({ title, children, open, onClose, warning, closeButtonText }) => {
  const classes = useStyles()
  return (
    <div>
      <Dialog
        open={open}
        TransitionComponent={Transition}
        onClose={onClose}
        style={{ maxHeight: "calc(100vh - 50px)" }}
        keepMounted
      >
        <DialogTitle>
          <Gh left>
            {warning && <Warning className={classes.warning} />}
            &nbsp;
            <div style={{ paddingBottom: "8px" }}>{title}</div>
          </Gh>
        </DialogTitle>
        <DialogContent>
          {(Array.isArray(children) ? children : [children]).map((c, i) => {
            if (typeof c === "string") {
              return <DialogContentText key={i}>{c}</DialogContentText>
            } else {
              return <span key={i}>{c}</span>
            }
          })}
        </DialogContent>
        <DialogActions>
          <Gv>
            <span />
            <Gh>
              <ContainedTextButton color={"secondary"} onClick={onClose}>
                {closeButtonText || "Close"}
              </ContainedTextButton>
            </Gh>
            <span />
          </Gv>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default Announce
