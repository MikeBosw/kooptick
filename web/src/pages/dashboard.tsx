import Layout from "../component/layout"
import React from "react"
import WhenReady from "../component/when-ready"
import { Grid, IconButton } from "@material-ui/core"
import { Assignment, Home, PeopleAlt } from "@material-ui/icons"
import { makeStyles } from "@material-ui/core/styles"
import { MIDPOINT_COLOR } from "../lib/theme"
import { useGoTo } from "../lib/route/route"
import { useAuth } from "../lib/auth/auth-context"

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
  const { pending } = useAuth()
  const classes = useStyles()
  const goToInvoices = useGoTo("/invoices")
  const goToRealties = useGoTo("/realties")
  const goToClients = useGoTo("/clients")
  return (
    <Layout restricted={true}>
      <WhenReady loading={pending}>
        <Grid container direction="column">
          <Grid item>
            <IconButton onClick={goToRealties} className={classes.blackIconButton}>
              <Home />
              &nbsp;Properties
            </IconButton>
          </Grid>
          <Grid>
            <IconButton onClick={goToClients} className={classes.blackIconButton}>
              <PeopleAlt />
              &nbsp;Clients
            </IconButton>
          </Grid>
          <Grid>
            <IconButton onClick={goToInvoices} className={classes.blackIconButton}>
              <Assignment />
              &nbsp;Invoices
            </IconButton>
          </Grid>
        </Grid>
      </WhenReady>
    </Layout>
  )
}

export default DashboardPage
