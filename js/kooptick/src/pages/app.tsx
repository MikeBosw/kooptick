import React, { useContext } from 'react'
import { Theme } from '@material-ui/core/styles'
import { Layout } from '../components/Layout'
import { Router } from '@reach/router'
import SignInOrUpForm from '../components/SignInOrUpForm'
import { SignOut } from '../components/SignOut'
import { Integrate } from '../components/Integrate'
import { Invoices } from '../components/Invoices'
import { AuthContext } from '../context/AuthContext'
import { RealtyContext, RealtyState } from '../context/RealtyContext'
import { Backdrop, Card, Container, Fade, Grid, Modal, Typography } from '@material-ui/core'
import { makeStyles } from '@material-ui/styles'
import { TheemContext } from '../context/TheemContext'
import { Dashboard } from '../components/Dashboard'
import { IntegrationContext, IntegrationState } from '../context/IntegrationContext'

const useStylesWithTheme = (theme: Theme) =>
  makeStyles({
    noOutline: {
      outlineStyle: 'none'
    },
    alertContainer: {
      position: 'relative',
      top: '15vh',
      bottom: '15vh',
      outlineStyle: 'none'
    },
    alertCardGrid: {
      height: '100%'
    },
    alertCard: {
      background: 'transparent',
      color: theme.palette.primary.contrastText,
      height: '15vh',
      border: 0
    }
  })

const LoadingScreen = () => {
  const classes = useStylesWithTheme(useContext(TheemContext))()
  const authState = useContext(AuthContext)
  const realtyState = useContext(RealtyContext)
  let open: boolean, text: string
  if (authState.userStatus === 'pending' || !realtyState.loaded) {
    open = true
    text = 'Signing you in...'
  } else {
    open = false
    text = ''
  }
  return (
    <Modal
      open={open}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500
      }}
    >
      <Fade in={open} timeout={200}>
        <Container maxWidth={'sm'} className={classes.alertContainer}>
          <div tabIndex={-1} className={classes.noOutline}>
            <Card className={classes.alertCard} elevation={0}>
              <Grid
                className={classes.alertCardGrid}
                container
                direction="column"
                justify="center"
                alignItems="center"
                spacing={1}
              >
                <Typography variant={'h3'}>{text}</Typography>
              </Grid>
            </Card>
          </div>
        </Container>
      </Fade>
    </Modal>
  )
}

const isUserBrandNew = (integrationState: IntegrationState, realtyState: RealtyState) => {
  if (!integrationState.loaded || !realtyState.loaded) {
    return false
  }
  if (integrationState.integrations.length === 0) {
    return true
  }
  const integration = integrationState.integrations[0]
  if (integration.last_imported) {
    return false
  }
  const lastIntegrationUpdate = integration.created
  const unimported = realtyState.realties.filter(r => {
    return !(r.last_booking_import && r.last_booking_import > lastIntegrationUpdate)
  }).length
  return unimported > 0
}

const MainComponent = () => {
  const authState = useContext(AuthContext)
  const realtyState = useContext(RealtyContext)
  const integrationState = useContext(IntegrationContext)
  if (authState.userStatus === 'anonymous') {
    return (
      <Router basepath={'app'}>
        <SignInOrUpForm default redirect={'./'} />
      </Router>
    )
  }
  console.log('realties:', realtyState.realties)
  const brandNewUser = isUserBrandNew(integrationState, realtyState)
  return (
    <div>
      <LoadingScreen />
      {realtyState.loaded && integrationState.loaded && (
        <Router basepath={'app'}>
          <Integrate key={'register'} path={'register'} default={brandNewUser} />
          <Dashboard key={'home'} path={'home'} default={!brandNewUser} />
          <Invoices key={'invoices'} path={'invoices/:realtyId'} />
          <SignOut key={'signout'} redirect={'/'} path={'signout'} />
        </Router>
      )}
    </div>
  )
}

const AppPage = () => {
  return (
    <Layout>
      <div>
        <MainComponent />
      </div>
    </Layout>
  )
}

export default AppPage
