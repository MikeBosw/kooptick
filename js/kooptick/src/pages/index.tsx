import React, { useContext, useState } from 'react'
import { Layout } from '../components/Layout'
import { Theme, withStyles } from '@material-ui/core/styles'
import { withSpaghetti, WithSpaghetti } from '../context/SpaghettiContext'
import { RisingCard } from '../components/RisingCard'
import { Container, Grid, Typography } from '@material-ui/core'
import { AuthContext } from '../context/AuthContext'
import { navigate } from '@reach/router'

const styles = (theme: Theme) => ({
  indexPage: {},
  landingContainer: {
    paddingTop: theme.spacing() * 4,
    paddingLeft: theme.spacing() * 0.5,
    paddingRight: theme.spacing() * 0.5
  },
  landingCard: {
    paddingTop: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 2,
    background: 'rgba(255, 255, 255, 0.15)'
  },
  landingCardHover: {
    paddingTop: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 2,
    background: 'rgba(255, 255, 255, 0.25)'
  }
})

interface IndexPageProps {
  readonly classes: any
}

const IndexPage: React.FunctionComponent<IndexPageProps & WithSpaghetti> = props => {
  const [hovering, setHovering] = useState(false)
  const { userStatus } = useContext(AuthContext)
  if (userStatus === 'authenticated') {
    navigate('/app').then()
    return <span />
  }
  const { classes } = props
  return (
    <Layout hideLinks>
      <div className={classes.indexPage}>
        <Container maxWidth="xs" className={classes.landingContainer}>
          <RisingCard
            onHover={isHovering => setHovering(isHovering)}
            className={hovering ? classes.landingCardHover : classes.landingCard}
          >
            <Grid container direction="column" justify="center" alignItems="center">
              <Typography variant={'h6'}>Do you rent out properties?</Typography>
              <p />
              <Typography variant={'h6'}>Do you track bookings by hand?</Typography>
              <p />
              <Typography variant={'h6'}>Are invoicing and accounting fun?</Typography>
            </Grid>
          </RisingCard>
          <Grid container direction={'column'} justify={'center'} alignItems={'center'}>
            <p />
            <Typography>Current solutions are clumsy.</Typography>
            <p />
            <Typography>
              We are working on something <strong>better</strong>.
            </Typography>
            <p />
            <Typography>That&apos;s all for now, but watch this space.</Typography>
          </Grid>
        </Container>
      </div>
    </Layout>
  )
}

export default withStyles(styles)(withSpaghetti(IndexPage))
