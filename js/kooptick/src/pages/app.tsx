import React, { useContext } from 'react'
import { Theme } from '@material-ui/core/styles'
import { Layout } from '../components/Layout'
import { Router } from '@reach/router'
import SignInOrUpForm from '../components/SignInOrUpForm'
import { SignOut } from '../components/SignOut'
import { RegisterListingsCount } from '../components/RegisterListingsCount'
import { AuthContext } from '../context/AuthContext'
import { RealtyContext } from '../context/RealtyContext'
import { Backdrop, Fade, Grid, Modal, Typography } from '@material-ui/core'
import { makeStyles } from '@material-ui/styles'
import { RisingCard } from '../components/RisingCard'

const styles = (_: Theme) => ({
  appPage: {}
})

const useStyles = makeStyles(styles)

const LoadingScreen = () => {
  const authState = useContext(AuthContext)
  const realtyState = useContext(RealtyContext)
  let open: boolean, text: string
  if (authState.userStatus === 'pending') {
    open = true
    text = 'Signing you in...'
  } else if (!realtyState.loaded) {
    open = true
    text = 'Loading your properties...'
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
      <div tabIndex={-1}>
        <Fade in={open}>
          <RisingCard>
            <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
              <Grid item>
                <Typography>{text}</Typography>
              </Grid>
            </Grid>
          </RisingCard>
        </Fade>
      </div>
    </Modal>
  )
}

const MainComponent = () => {
  const authState = useContext(AuthContext)
  if (authState.userStatus === 'anonymous') {
    return (
      <Router basepath={'app'}>
        <SignInOrUpForm default redirect={'./'} />
      </Router>
    )
  }
  return (
    <div>
      <LoadingScreen />
      <Router basepath={'app'}>
        <RegisterListingsCount key={'register/listings'} default />
        <SignOut key={'signout'} redirect={'/'} path={'signout'} />
      </Router>
    </div>
  )
}

const AppPage = () => {
  const classes = useStyles()
  return (
    <Layout>
      <div className={classes.appPage}>
        <MainComponent />
      </div>
    </Layout>
  )
}

export default AppPage
