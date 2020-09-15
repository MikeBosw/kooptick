import { RisingCard } from '../RisingCard'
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
import React, { useEffect } from 'react'
import { ServicesContext } from '../../context/ServiceContext'
import { IntegrationContext } from '../../context/IntegrationContext'
import { RealtyContext } from '../../context/RealtyContext'
import { useNavigate } from '@reach/router'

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
  const { integrations, integrationsLoaded } = React.useContext(IntegrationContext)
  const { realties, realtiesLoaded } = React.useContext(RealtyContext)

  const [apiKey, setApiKey] = React.useState('')
  const [pending, setPending] = React.useState(false)
  const [integrationId, setIntegrationId] = React.useState('')
  const [hasInternalFailure, setHasInternalFailure] = React.useState(false)

  const navigate = useNavigate()

  useEffect(() => {
    if (!realtiesLoaded || !integrationsLoaded) {
      return
    }
    const status = (integrations.find(v => v.id === integrationId)?.last_status || '').trim()
    if (status.toUpperCase() === 'STORED_REALTIES') {
      navigate('progress').then()
    }
  }, [realties, realtiesLoaded, integrations, integrationsLoaded, navigate])

  if (!integrationsLoaded || !realtiesLoaded) {
    return <span />
  }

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

  const integration = integrations.find(v => v.id === integrationId)
  const hasIntegrationFailure = !!integration?.last_failed
  let helperText
  if (hasInternalFailure) {
    helperText = 'An error occurred. Please contact help@kooptick.com.'
  } else if (hasIntegrationFailure) {
    helperText = 'That key did not work. Please try again.'
  } else {
    if (pending) {
      helperText = 'Integrating with Hostfully...'
    }
  }
  const hasError = hasInternalFailure || hasIntegrationFailure

  return (
    <Container maxWidth="sm" className={classes.registerContainer}>
      <div className={classes.header}>
        <Grid container direction="column" justify="center" alignItems="center">
          <Typography variant={'h5'}>Welcome!</Typography>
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
