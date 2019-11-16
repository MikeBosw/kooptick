import React, { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { navigate } from '@reach/router'
import { Container, Grid, makeStyles, Theme, Typography } from '@material-ui/core'
import { Routable } from '../lib/routable'

const styles = (theme: Theme) => ({
  dashboardContainer: {}
})

const useStyles = makeStyles(styles)

export const Dashboard: React.FunctionComponent<Routable> = () => {
  const authState = useContext(AuthContext)
  const classes = useStyles()

  if (!authState.userInfo) {
    navigate('/app/signin').then()
    return <span />
  }

  return (
    <div>
      <Container className={classes.dashboardContainer}>
        <Grid container direction="row" justify="center" alignItems="center">
          <Typography>You are logged in as {authState.userInfo.email}.</Typography>
        </Grid>
      </Container>
    </div>
  )
}
