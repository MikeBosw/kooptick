import React, { MouseEventHandler } from "react"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Slide from "@mui/material/Slide"
import { TransitionProps } from "@mui/material/transitions"
import ContainedTextButton from "../contained-text-button"
import { Warning } from "@mui/icons-material"
import Gh from "../grid/gh"

import makeStyles from "@mui/styles/makeStyles"
import { Theme } from "@mui/material"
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
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  const { children, ...rest } = props
  return (
    <Slide direction="up" ref={ref} {...rest}>
      {children}
    </Slide>
  )
})

const Confirm: React.FunctionComponent<{
  open: boolean
  onConfirm: MouseEventHandler
  onCancel: MouseEventHandler
  title: string
  footer?: React.ReactNode
  canConfirm?: boolean
  warning?: boolean
  hideCancelButton?: boolean
  noMaxWidth?: boolean
  dialogContentRef?: React.Ref<HTMLElement>
}> = ({
  title,
  footer,
  children,
  open,
  onConfirm,
  onCancel,
  warning,
  canConfirm,
  hideCancelButton,
  noMaxWidth,
  dialogContentRef,
}) => {
  const classes = useStyles()
  return (
    <div>
      <Dialog
        open={open}
        TransitionComponent={Transition}
        onClose={onCancel}
        style={{ maxHeight: "calc(100vh - 50px)" }}
        maxWidth={noMaxWidth ? false : "md"}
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
        <DialogContent
          id={`dialogContent-${title}-${Math.random()}`}
          style={{ maxWidth: noMaxWidth ? undefined : 1000 }}
          ref={dialogContentRef}
        >
          <div className={classes.confirmationText}>
            <Gv spacious>
              {(Array.isArray(children) ? children : [children]).map((c, i) => {
                return <span key={i}>{c}</span>
              })}
            </Gv>
          </div>
        </DialogContent>
        <DialogActions>
          <Gh spread>
            <div style={{ width: "18em" }}>
              <Gv>
                <span />
                <Gh left>
                  <span />
                  <span />
                  <Gv>{footer}</Gv>
                </Gh>
              </Gv>
            </div>{" "}
            <Gh right>
              {!hideCancelButton && (
                <ContainedTextButton onClick={onCancel} color="primary">
                  Cancel
                </ContainedTextButton>
              )}
              <ContainedTextButton
                onClick={onConfirm}
                color="secondary"
                disabled={canConfirm === false}
              >
                OK
              </ContainedTextButton>
            </Gh>
          </Gh>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default Confirm
