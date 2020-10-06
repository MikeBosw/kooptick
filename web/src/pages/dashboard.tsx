import Layout from "../component/layout"
import React, { useEffect } from "react"
import WhenReady from "../component/when-ready"
import { KooptianClients, useClientStream } from "../lib/data/data-ops"
import { Grid, IconButton } from "@material-ui/core"
import { Assignment, Home, PeopleAlt } from "@material-ui/icons"
import { makeStyles } from "@material-ui/core/styles"
import { useCramped } from "../lib/screen"
import { MIDPOINT_COLOR } from "../lib/theme"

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
  const { data, error, loading } = useClientStream()
  const classes = useStyles()
  const cramped = useCramped()
  useEffect(() => {
    if (error || loading) {
      return
    }
    if (process.browser) {
      (window as { data?: KooptianClients }).data = data
    }
  }, [data, error, loading])
  return (
    <Layout restricted={true}>
      <WhenReady loading={loading} error={error}>
        <Grid container direction="column">
          <Grid item>
            <IconButton className={classes.blackIconButton}>
              <Home />
              &nbsp;Properties
            </IconButton>
          </Grid>
          <Grid>
            <IconButton className={classes.blackIconButton}>
              <PeopleAlt />
              &nbsp;Clients
            </IconButton>
          </Grid>
          <Grid>
            <IconButton className={classes.blackIconButton}>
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
