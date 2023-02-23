import Layout from "../component/layout"
import React from "react"
import { IconButton } from "@mui/material"
import { Assignment, Home, PeopleAlt } from "@mui/icons-material"
import makeStyles from "@mui/styles/makeStyles"
import { MIDPOINT_COLOR } from "../lib/theme"
import Gv from "../component/grid/gv"
import { useLoadingRouterWithLoadingKey } from "../lib/route/loading-router"

const styles = () => ({
  midColorIconButton: {
    color: MIDPOINT_COLOR,
  },
  blackIconButton: {
    color: "black",
  },
})

const useStyles = makeStyles(styles)

const DashboardPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const { goToRoute } = useLoadingRouterWithLoadingKey("dashboard-to-entity-page")
  return (
    <Layout restricted={true} optimisticAuth={true}>
      <Gv>
        <IconButton
          onClick={() => goToRoute("/invoices", "on-click")}
          className={classes.blackIconButton}
          size="large"
        >
          <Assignment />
          &nbsp;Invoices
        </IconButton>
        <IconButton
          onClick={() => goToRoute("/clients", "on-click")}
          className={classes.blackIconButton}
          size="large"
        >
          <PeopleAlt />
          &nbsp;Clients
        </IconButton>
        <IconButton
          onClick={() => goToRoute("/realties", "on-click")}
          className={classes.blackIconButton}
          size="large"
        >
          <Home />
          &nbsp;Properties
        </IconButton>
      </Gv>
    </Layout>
  )
}

export default DashboardPage
