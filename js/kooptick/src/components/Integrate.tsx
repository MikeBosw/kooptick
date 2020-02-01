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
import React from 'react'
import { ServicesContext } from '../context/ServiceContext'
import { IntegrationContext } from '../context/IntegrationContext'
import { RealtyContext } from '../context/RealtyContext'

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
  },
  helperText: {
    marginLeft: 'auto',
    marginRight: 'auto'
  }
})

const useStyles = makeStyles(styles)

const RegisterListingsCountRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
}> = () => {
  const classes = useStyles()
  const services = React.useContext(ServicesContext)
  const integrationState = React.useContext(IntegrationContext)
  const realtyState = React.useContext(RealtyContext)

  const [apiKey, setApiKey] = React.useState('')
  const [pending, setPending] = React.useState(false)
  const [integrationId, setIntegrationId] = React.useState('')
  const [hasInternalFailure, setHasInternalFailure] = React.useState(false)

  const handleInputChange = (event: any) => {
    setApiKey(event.target.value)
  }

  const onNextClick = async () => {
    setPending(true)
    setIntegrationId('')
    setHasInternalFailure(false)
    const creation = services.integrator.integrate(apiKey)
    ;(await creation)
      .ifFailure(error => {
        setPending(false)
        setIntegrationId('')
        setHasInternalFailure(true)
        console.error('error creating realties:', error)
      })
      .ifOk(v => {
        // leave pending as-is; if the integration succeeds, we should see the next screen shortly.
        setIntegrationId(v.id)
        setHasInternalFailure(false)
      })
  }

  const integration = integrationState.integrations.find(v => v.id === integrationId)
  const hasIntegrationFailure = !!integration?.last_failed
  let helperText
  if (hasInternalFailure) {
    helperText = 'An error occurred. Please contact help@kooptick.com.'
  } else if (hasIntegrationFailure) {
    helperText = 'That key did not work. Please try again.'
  } else {
    if (pending) {
      if (
        integration?.last_status === 'FETCHED_REALTIES' ||
        integration?.last_status === 'STORED_REALTIES'
      ) {
        const lastIntegrationUpdate = integration.last_imported || integration.created
        const unimported = realtyState.realties.filter(r => {
          return !(r.last_booking_import && r.last_booking_import > lastIntegrationUpdate)
        }).length
        helperText = `Loading bookings for ${unimported ? `${unimported} more` : 'all'} realties...`
      } else {
        helperText = 'Integrating with Hostfully...'
      }
    }
  }
  const hasError = hasInternalFailure || hasIntegrationFailure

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
                helperText={helperText}
                FormHelperTextProps={{
                  error: hasError,
                  className: classes.helperText
                }}
              />
            </Grid>
          </Grid>
          <Grid item>
            <Button
              onClick={onNextClick}
              className={classes.nextButton}
              color={'secondary'}
              variant={'contained'}
              disabled={pending && !hasError}
            >
              Next
            </Button>
          </Grid>
        </Grid>
      </RisingCard>
    </Container>
  )
}
export const Integrate = withStyles(styles)(RegisterListingsCountRaw)
