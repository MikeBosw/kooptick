import React from 'react'
import { Theme, withStyles } from '@material-ui/core/styles'
import { Layout } from '../components/Layout'
import { Router } from '@reach/router'
import { SpaghettiConsumer } from '../containers/Spaghetti'
import SignInOrUpForm from '../components/SignInOrUpForm'
import { SignOut } from '../components/SignOut'
import { RegisterListingsCount } from '../components/RegisterListingsCount'
import { RegisterListings } from '../components/RegisterListings'

const styles = (_: Theme) => ({
  appPage: {}
})

interface AppPageProps {
  readonly classes: any
}

interface AppPageState {
  currentPage: string
}

interface WelcomeProps {
  readonly children?: React.ReactNode | readonly React.ReactNode[]
  readonly default?: boolean
}

class Welcome extends React.Component<WelcomeProps, {}> {
  render() {
    return (
      <SpaghettiConsumer>
        {_ => (
          <Router>
            <RegisterListingsCount default />
            <RegisterListings path={'register/details/:initialCount'} />
          </Router>
        )}
      </SpaghettiConsumer>
    )
  }
}

class AppPage extends React.Component<AppPageProps, AppPageState> {
  render() {
    const { classes } = this.props
    return (
      <Layout>
        <div className={classes.appPage}>
          <SpaghettiConsumer>
            {spaghetti => (
              <Router basepath={'app'}>
                {!(spaghetti && spaghetti!.signedIn()) ? (
                  <SignInOrUpForm default redirect={'./'} />
                ) : (
                  [
                    <Welcome key={'register/listings'} default />,
                    <SignOut key={'signout'} redirect={'register/listings'} path={'signout'} />
                  ]
                )}
              </Router>
            )}
          </SpaghettiConsumer>
        </div>
      </Layout>
    )
  }
}

export default withStyles(styles)(AppPage)
