import React, { MouseEvent } from 'react'
import {
  Button,
  Container,
  FormGroup,
  FormHelperText,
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

// TODO: consolidate with SignUpForm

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
  readonly default?: boolean
  readonly classes: any
  readonly onSuccess: (userInfo: UserInfo) => any
  readonly onFailure?: (error: AuthError) => any
}

interface SignInFormState {
  email: string
  password: string
  errorByField: { email: string; password: string }
  errorOverall: string
}

function noFieldErrors(): { email: string; password: string } {
  return { email: '', password: '' }
}

class SignInFormUnstyled extends React.Component<SignInFormProps & WithServices, SignInFormState> {
  state = {
    email: '',
    password: '',
    errorByField: noFieldErrors(),
    errorOverall: ''
  }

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
        this.setState({ errorOverall: '', errorByField: noFieldErrors() })
      })
      .catch((error: AuthError) => {
        if (!error.json) {
          this.setState({ errorOverall: error.message, errorByField: noFieldErrors() })
        } else {
          const errorByField = noFieldErrors()
          const errorOverall: string[] = []
          for (const [field, problem] of Object.entries(error.json)) {
            if (field === 'password') {
              errorByField.password = `${problem}`
            } else if (field === 'email' || field === 'username') {
              errorByField.email = `${problem}`
            } else {
              errorOverall.push(`${problem}`)
            }
          }
          this.setState({ errorOverall: errorOverall.join(' '), errorByField })
        }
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
              Create a Kooptick account.
            </Typography>
            <FormGroup>
              <TextField
                className={classes.signInCtrl}
                placeholder={'Email'}
                // autoFocus={true}  // discouraged per jsx-a11y/no-autofocus
                error={!!this.state.errorByField.email}
                helperText={this.state.errorByField.email}
                onChange={evt => this.setState({ email: evt.target.value })}
              />
              <TextField
                className={classes.signInCtrl}
                placeholder={'Password'}
                type={'password'}
                error={!!this.state.errorByField.password}
                helperText={this.state.errorByField.password}
                onChange={evt => this.setState({ password: evt.target.value })}
              />
              <Grid container direction={'column'} alignItems={'center'} justify={'center'}>
                {this.state.errorOverall && (
                  <FormHelperText error>{this.state.errorOverall}</FormHelperText>
                )}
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

// for some reason this type hint is needed to let users of SignInForm omit the services arg.
const SignInFormServiced: React.FunctionComponent<SignInFormProps> = serviced(SignInFormUnstyled)

export const SignInForm = withStyles(styles)(SignInFormServiced)
