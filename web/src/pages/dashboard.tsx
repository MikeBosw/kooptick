import Layout from "../component/layout"
import React from "react"
import { Grid, IconButton } from "@material-ui/core"
import { Assignment, Home, PeopleAlt } from "@material-ui/icons"
import { makeStyles } from "@material-ui/core/styles"
import { MIDPOINT_COLOR } from "../lib/theme"
import { useGoTo } from "../lib/route/route"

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
  const goToInvoices = useGoTo("/invoices")
  const goToRealties = useGoTo("/realties")
  const goToClients = useGoTo("/clients")
  return (
    <Layout restricted={true} stretch={false}>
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
    </Layout>
  )
}

export default DashboardPage
