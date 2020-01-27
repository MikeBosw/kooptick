import { RisingCard } from './RisingCard'
import {
  Button,
  Container,
  Grid,
  InputAdornment,
  makeStyles,
  TextField,
  Theme,
  Typography,
  withStyles
} from '@material-ui/core'
import { Home } from '@material-ui/icons'
import React, { useContext } from 'react'
import { ServicesContext } from '../context/ServiceContext'

const styles = (theme: Theme) => ({
  registerContainer: {},
  registerForm: {
    paddingTop: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 2
  },
  header: {
    marginBottom: theme.spacing() * 2
  },
  input: {
    width: theme.spacing() * 13 * 3
  },
  formInput: {
    marginTop: theme.spacing()
  },
  fee: {
    width: theme.spacing() * 40
  },
  nextButton: {
    marginTop: theme.spacing() * 2
  }
})

const useStyles = makeStyles(styles)

const RegisterListingsCountRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
}> = () => {
  const classes = useStyles()
  const services = useContext(ServicesContext)

  const [apiKey, setApiKey] = React.useState('')
  const [pending, setPending] = React.useState(false)

  const handleInputChange = (event: any) => {
    setApiKey(event.target.value)
  }

  const onNextClick = async () => {
    setPending(true)
    const creation = services.integrator.integrate(apiKey)
    ;(await creation).ifFailure(error => {
      // only set pending to false if there was a failure.
      // if not, the user should shortly be progressed.
      setPending(false)
      // TODO: display error to user
      console.error('error creating realties:', error)
    })
  }

  return (
    <Container maxWidth="sm" className={classes.registerContainer}>
      <div className={classes.header}>
        <Grid container direction="column" justify="center" alignItems="center">
          <Typography variant={'h5'}>Describe Your Needs</Typography>
        </Grid>
      </div>
      <RisingCard className={classes.registerForm}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          <Grid item>
            <Typography>Please enter your Hostfully API key.</Typography>
          </Grid>
          <Grid
            className={classes.formInput}
            container
            direction="row"
            justify="center"
            spacing={2}
          >
            <Grid item>
              <TextField
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Home />
                    </InputAdornment>
                  )
                }}
                className={classes.input}
                value={apiKey}
                variant="outlined"
                margin="dense"
                onChange={handleInputChange}
              />
            </Grid>
          </Grid>
          <Grid item>
            <Button
              onClick={onNextClick}
              className={classes.nextButton}
              color={'secondary'}
              variant={'contained'}
              disabled={pending}
            >
              Next
            </Button>
          </Grid>
        </Grid>
      </RisingCard>
    </Container>
  )
}
export const RegisterListingsCount = withStyles(styles)(RegisterListingsCountRaw)
