import React from "react"
import { TransitionProps } from "@mui/material/transitions"
import Slide from "@mui/material/Slide"
import Dialog from "@mui/material/Dialog"
import DialogTitle from "@mui/material/DialogTitle"
import Gh from "../grid/gh"
import DialogContent from "@mui/material/DialogContent"
import DialogContentText from "@mui/material/DialogContentText"

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  const { children, ...rest } = props
  return (
    <Slide direction="left" ref={ref} {...rest}>
      {children}
    </Slide>
  )
})

export const Insist: React.FunctionComponent<{
  open: boolean
  title: string
  noScroll?: boolean
}> = ({ title, children, open, noScroll }) => {
  return (
    <div>
      <Dialog
        open={open}
        TransitionComponent={Transition}
        style={{ maxHeight: "calc(100vh - 50px)" }}
        keepMounted
      >
        <DialogTitle>
          <Gh left>
            <div style={{ paddingBottom: "8px" }}>{title}</div>
          </Gh>
        </DialogTitle>
        <DialogContent style={{ overflow: "hidden" }}>
          {(Array.isArray(children) ? children : [children]).map((c, i) => {
            if (typeof c === "string") {
              return <DialogContentText key={i}>{c}</DialogContentText>
            } else {
              return <span key={i}>{c}</span>
            }
          })}
        </DialogContent>
      </Dialog>
    </div>
  )
}
