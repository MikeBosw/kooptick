import React from 'react'
import { Layout } from '../components/Layout'
import { Theme, withStyles } from '@material-ui/core/styles'
import { withSpaghetti, WithSpaghetti } from '../containers/Spaghetti'
import { RisingCard } from '../components/RisingCard'
import { Container, Grid, Typography } from '@material-ui/core'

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

interface IndexPageState {
  hovering: boolean
}

class IndexPage extends React.Component<IndexPageProps & WithSpaghetti, IndexPageState> {
  state = { hovering: false }

  onHover = (isHovering: boolean) => this.setState({ hovering: isHovering })

  render() {
    const { classes } = this.props
    return (
      <Layout hideLinks>
        <div className={classes.indexPage}>
          <Container maxWidth="xs" className={classes.landingContainer}>
            <RisingCard
              onHover={this.onHover}
              className={this.state.hovering ? classes.landingCardHover : classes.landingCard}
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
}

const indexPage: React.FunctionComponent<IndexPageProps> = withSpaghetti(IndexPage)

export default withStyles(styles)(indexPage)
