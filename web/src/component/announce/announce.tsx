import React from "react"
import Button from "@material-ui/core/Button"
import Dialog from "@material-ui/core/Dialog"
import DialogActions from "@material-ui/core/DialogActions"
import DialogContent from "@material-ui/core/DialogContent"
import DialogContentText from "@material-ui/core/DialogContentText"
import DialogTitle from "@material-ui/core/DialogTitle"
import Slide from "@material-ui/core/Slide"
import { TransitionProps } from "@material-ui/core/transitions"
import { Warning } from "@material-ui/icons"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Gh from "../grid/gh"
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
          {(children?.map && typeof children !== "string" ? children : [children]).map((c, i) => {
            return <DialogContentText key={i}>{c}</DialogContentText>
          })}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="primary">
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default Announce
