import React from "react"
import { Moment } from "moment/moment"
import Client from "../../../../entity/client"
import { Theme } from "@mui/material"
import makeStyles from "@mui/styles/makeStyles"

const styles = (theme: Theme) => ({
  featureRowInnards: {
    width: "100%",
  },
  conflictResolvedBoop: {
    padding: "5px 6px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    border: "1px solid rgb(0, 0, 0, 0.05)",
    background: theme.palette.primary.main,
    color: "white",
  },
  conflictBoop: {
    padding: "5px 6px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    border: "1px solid rgb(0, 0, 0, 0.05)",
    background: theme.palette.secondary.main,
    color: "white",
  },
})

const useStyles = makeStyles(styles)

export const ReportConfirmView: React.FunctionComponent<{
  dates: { from: Moment; to: Moment }
  clients: readonly Client[]
}> = () => null
