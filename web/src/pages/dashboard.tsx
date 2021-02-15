import Layout from "../component/layout"
import React from "react"
import { IconButton } from "@material-ui/core"
import { Assignment, Home, PeopleAlt } from "@material-ui/icons"
import { makeStyles } from "@material-ui/core/styles"
import { MIDPOINT_COLOR } from "../lib/theme"
import Gv from "../component/grid/gv"
import { useLoadingRouterWithLoadingKey } from "../lib/route/loading-router"
import { useRealtyStream } from "../lib/data/realty-ops"
import { useInvoices } from "../lib/data/invoice-ops"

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
  const goToInvoices = () => goToRoute("/invoices")
  const goToRealties = () => goToRoute("/realties")
  const goToClients = () => goToRoute("/clients")
  // kick off the two large data fetches in anticipation of the Kooptian's next possible moves.
  useInvoices()
  useRealtyStream("AN_EXCEPTION_TO_THE_INVOICES_RULE")
  return (
    <Layout restricted={true}>
      <Gv>
        <IconButton onClick={goToInvoices} className={classes.blackIconButton}>
          <Assignment />
          &nbsp;Invoices
        </IconButton>
        <IconButton onClick={goToClients} className={classes.blackIconButton}>
          <PeopleAlt />
          &nbsp;Clients
        </IconButton>
        <IconButton onClick={goToRealties} className={classes.blackIconButton}>
          <Home />
          &nbsp;Properties
        </IconButton>
      </Gv>
    </Layout>
  )
}

export default DashboardPage
