import { navigate, Router } from '@reach/router'
import { SignUpForm } from './SignUpForm'
import { SignInForm } from './SignInForm'
import React from 'react'
import { Container } from '@material-ui/core'
import { AuthPath } from '../navigation/Navigation'

interface SignInOrUpProps {
  redirect: string
  default?: boolean
}

// TODO: there's a state change *after* the component has unmounted; fix.

export default class SignInOrUpForm extends React.Component<SignInOrUpProps, {}> {
  render() {
    const { redirect } = this.props
    return (
      <Container>
        <Router>
          <SignUpForm
            default={true}
            path={AuthPath.SIGN_UP}
            onSuccess={async () => {
              await navigate(redirect)
            }}
          />
          <SignInForm
            path={AuthPath.SIGN_IN}
            onSuccess={async () => {
              await navigate(redirect)
            }}
          />
        </Router>
      </Container>
    )
  }
}
