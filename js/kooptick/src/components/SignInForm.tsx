import React, { MouseEvent } from 'react'
import {
  Button,
  Container,
  FormGroup,
  Grid,
  TextField,
  Theme,
  Typography,
  withStyles
} from '@material-ui/core'
import { serviced, WithServices } from '../containers/Serviced'
import { RisingCard } from './RisingCard'
import { AuthError, UserInfo } from '../services/auth'
import { Link } from '@reach/router'
import { AuthPath } from '../navigation/Navigation'

const styles = (theme: Theme) => ({
  signInContainer: {
    paddingTop: theme.spacing() * 4
  },
  signInForm: {
    paddingTop: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 2
  },
  signInFormTitle: {
    marginBottom: theme.spacing()
  },
  signInCtrl: {
    margin: theme.spacing(),
    width: theme.spacing() * 30
  },
  signInButton: {
    margin: theme.spacing() * 2
  }
})

interface SignInFormProps {
  readonly path?: string
  readonly classes: any
  readonly onSuccess: (userInfo: UserInfo) => any
  readonly onFailure?: (message: AuthError) => any
}

interface SignInFormState {
  email: string
  password: string
}

class SignInFormRaw extends React.Component<SignInFormProps & WithServices, SignInFormState> {
  constructor(props: Readonly<SignInFormProps & WithServices>) {
    super(props)
    this.onClick = this.onClick.bind(this)
  }

  onClick(evt: MouseEvent) {
    evt.preventDefault()
    const { auth } = this.props.services
    const { onSuccess, onFailure } = this.props
    const { email, password } = this.state
    auth
      .signIn(email, password)
      .then(userInfo => {
        onSuccess(userInfo)
      })
      .catch(error => {
        onFailure && onFailure(error)
      })
  }

  render() {
    const { classes } = this.props
    return (
      <Container maxWidth="xs" className={classes.signInContainer}>
        <RisingCard className={classes.signInForm}>
          <Grid container direction="column" justify="center" alignItems="center">
            <Typography className={classes.signInFormTitle} variant={'body1'}>
              Sign in to continue.
            </Typography>
            <FormGroup>
              <TextField
                className={classes.signInCtrl}
                placeholder={'Email'}
                // autoFocus={true}  // discouraged per jsx-a11y/no-autofocus
                onChange={evt => this.setState({ email: evt.target.value })}
              />
              <TextField
                className={classes.signInCtrl}
                placeholder={'Password'}
                type={'password'}
                onChange={evt => this.setState({ password: evt.target.value })}
              />
              <Grid container direction={'column'} alignItems={'center'} justify={'center'}>
                <Button
                  className={classes.signInButton}
                  color={'secondary'}
                  variant={'contained'}
                  onClick={this.onClick}
                >
                  Log In
                </Button>
                <Typography variant={'body2'}>
                  or <Link to={`/app/${AuthPath.SIGN_UP}`}>Sign Up</Link>
                </Typography>
              </Grid>
            </FormGroup>
          </Grid>
        </RisingCard>
      </Container>
    )
  }
}

// for some reason this type hint is needed to let users of SignUpForm omit the services arg.
const SignInFormServiced: React.FunctionComponent<SignInFormProps> = serviced(SignInFormRaw)

export const SignInForm = withStyles(styles)(SignInFormServiced)
