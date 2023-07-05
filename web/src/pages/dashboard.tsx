import Layout from "../component/layout"
import React from "react"
import { IconButton } from "@mui/material"
import { Assignment, Home, PeopleAlt } from "@mui/icons-material"
import makeStyles from "@mui/styles/makeStyles"
import { MIDPOINT_COLOR } from "../lib/theme"
import Gv from "../component/grid/gv"
import { useLoadingRouterWithLoadingKey } from "../lib/route/loading-router"
import { useInvoiceCount } from "../lib/data/invoice-ops"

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
  const { data: invoiceCount, loading } = useInvoiceCount({
    where: { reportable: { _eq: true }, deleted: { _eq: false } },
  })
  const { goToRoute } = useLoadingRouterWithLoadingKey("dashboard-to-entity-page")

  return (
    <Layout restricted={true} optimisticAuth={true}>
      <Gv>
        <IconButton
          onClick={() =>
            goToRoute(invoiceCount === 0 ? "/invoices/create-batch" : "/invoices", "on-click")
          }
          disabled={loading}
          className={classes.blackIconButton}
          size="large"
        >
          <Assignment />
          &nbsp;Invoices
        </IconButton>
        <IconButton
          onClick={() => goToRoute("/clients", "on-click")}
          disabled={loading || invoiceCount === 0}
          className={classes.blackIconButton}
          size="large"
        >
          <PeopleAlt />
          &nbsp;Clients
        </IconButton>
        <IconButton
          onClick={() => goToRoute("/realties", "on-click")}
          disabled={loading || invoiceCount === 0}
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
