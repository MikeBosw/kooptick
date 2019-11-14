import React from 'react'
import { Theme, withStyles } from '@material-ui/core/styles'
import { Layout } from '../components/Layout'
import { Router } from '@reach/router'
import SignInOrUpForm from '../components/SignInOrUpForm'
import { SignOut } from '../components/SignOut'
import { RegisterListingsCount } from '../components/RegisterListingsCount'
import { AuthConsumer } from '../context/AuthContext'

const styles = (_: Theme) => ({
  appPage: {}
})

interface AppPageProps {
  readonly classes: any
}

interface AppPageState {
  currentPage: string
}

class AppPage extends React.Component<AppPageProps, AppPageState> {
  render() {
    const { classes } = this.props
    return (
      <Layout>
        <div className={classes.appPage}>
          <AuthConsumer>
            {auth => (
              <Router basepath={'app'}>
                {auth.userStatus !== 'authenticated' ? (
                  <SignInOrUpForm default redirect={'./'} />
                ) : (
                  [
                    <RegisterListingsCount key={'register/listings'} default />,
                    <SignOut key={'signout'} redirect={'register/listings'} path={'signout'} />
                  ]
                )}
              </Router>
            )}
          </AuthConsumer>
        </div>
      </Layout>
    )
  }
}

export default withStyles(styles)(AppPage)
