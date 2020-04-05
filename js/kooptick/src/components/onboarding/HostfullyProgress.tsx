import { Button, Container, Grid, makeStyles, Theme, Typography } from '@material-ui/core'
import React, { useContext } from 'react'
import { RisingCard } from '../RisingCard'
import { RealtyContext } from '../../context/RealtyContext'
import { IntegrationContext } from '../../context/IntegrationContext'
import { useNavigate } from '@reach/router'

const styles = (theme: Theme) => ({
  hostfullyProgressContainer: {},
  hostfullyProgressContent: {}
})

const useStyles = makeStyles(styles)

export const HostfullyProgress: React.FunctionComponent<{
  default?: boolean
  path?: string
}> = () => {
  const classes = useStyles()
  const { realties, realtiesLoaded } = useContext(RealtyContext)
  const { integrations, integrationsLoaded } = useContext(IntegrationContext)
  const navigate = useNavigate()
  if (!realtiesLoaded || !integrationsLoaded) {
    return <span />
  }
  const integration = integrations.find(() => true)
  if (!integration) {
    console.error(
      'the user should not be on this page yet because no integration has begun; is this a bug?'
    )
    return <span />
  }
  const lastIntegrationUpdate = integration?.last_imported || integration?.created
  const unimported = realties.filter(r => {
    return !(r.last_booking_import && r.last_booking_import > lastIntegrationUpdate)
  }).length

  return (
    <Container maxWidth="sm" className={classes.hostfullyProgressContainer}>
      <RisingCard className={classes.hostfullyProgressContent}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          <Grid item>
            <Typography>{unimported} properties will now be imported.</Typography>
          </Grid>
          <Grid item>
            <Typography>
              The first time around, Hostfully bookings take a while to import. Not all bookings
              will be immediately available for invoicing.
            </Typography>
          </Grid>
          <Grid item>
            <Typography>
              Once the initial import completes, bookings will be refreshed for you automatically.
              Updates in Hostfully will be visible here within half an hour or less.
            </Typography>
          </Grid>
          <Grid item>
            <Button
              onClick={() => {
                navigate('/app').then()
              }}
            >
              Next
            </Button>
          </Grid>
        </Grid>
      </RisingCard>
    </Container>
  )
}
