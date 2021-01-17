import React from "react"
import Dialog from "@material-ui/core/Dialog"
import DialogActions from "@material-ui/core/DialogActions"
import DialogContent from "@material-ui/core/DialogContent"
import DialogContentText from "@material-ui/core/DialogContentText"
import DialogTitle from "@material-ui/core/DialogTitle"
import Slide from "@material-ui/core/Slide"
import { TransitionProps } from "@material-ui/core/transitions"
import { Warning } from "@material-ui/icons"

import { makeStyles } from "@material-ui/core/styles"
import { Button, Theme } from "@material-ui/core"
import Gh from "../grid/gh"
import ContainedTextButton from "../contained-text-button"
import Gv from "../grid/gv"

const useStyles = makeStyles((theme: Theme) => ({
  warning: {
    color: theme.palette.warning.main,
  },
}))

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children?: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />
})

const Announce: React.FunctionComponent<{
  open: boolean
  onClose: () => void
  title: string
  warning?: boolean
}> = ({ title, children, open, onClose, warning }) => {
  const classes = useStyles()
  return (
    <div>
      <Dialog open={open} TransitionComponent={Transition} keepMounted onClose={onClose}>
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
              <Button color={"primary"} onClick={onClose}>
                Close
              </Button>
            </Gh>
            <span />
          </Gv>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default Announce
