import { RisingCard } from './RisingCard'
import {
  Button,
  Container,
  createStyles,
  Grid,
  TextField,
  Theme,
  Typography,
  withStyles
} from '@material-ui/core'
import React from 'react'

const styles = (theme: Theme) =>
  createStyles({
    registerForm: {
      paddingTop: theme.spacing() * 2,
      paddingBottom: theme.spacing() * 2
    },
    header: {
      marginBottom: theme.spacing() * 2
    },
    input: {
      width: theme.spacing() * 35
    },
    formInput: {
      marginTop: theme.spacing(),
      padding: theme.spacing()
    },
    nextButton: {
      marginTop: theme.spacing() * 2
    },
    listingContainer: {
      textAlign: 'center',
      marginTop: theme.spacing() * 1.5
    }
  })

type ListingInputProps = {
  classes: any
  key?: any
  listing: Listing
  onUpdate: (listing: Listing) => void
}

class ListingInput extends React.Component<ListingInputProps, {}> {
  render() {
    const {
      classes,
      onUpdate,
      listing: { name, address }
    } = this.props
    return (
      <div className={classes.listingContainer}>
        <TextField
          className={classes.input}
          helperText={'Name'}
          variant="outlined"
          margin="dense"
          value={name}
          onChange={(event: any) => {
            onUpdate({ name: event.target.value, address })
          }}
        />
        <TextField
          className={classes.input}
          helperText={'Address'}
          variant="outlined"
          margin="dense"
          value={address}
          onChange={(event: any) => {
            onUpdate({ name, address: event.target.value })
          }}
        />
      </div>
    )
  }
}

type Listing = { name: string; address: string }

class RegisterListingsRaw extends React.Component<
  { classes: any; initialCount?: number; path: string },
  { listings: { [id: string]: Listing } }
> {
  state = { listings: {} }

  componentDidMount(): void {
    const { initialCount } = this.props
    // TODO: think we need some global spaghetti state here to share between components
    //       or maybe we can use the navigator's state push/pop...
    const listings: { [id: string]: Listing } = {}
    for (let i = 0; i < (initialCount || 0); i++) {
      const name = `Property ${i + 1}`
      listings[name] = { name, address: '' }
    }
    this.setState({ listings })
  }

  render() {
    const { classes } = this.props
    const { listings } = this.state

    const toListingInputs = (listings: { [id: string]: Listing }) => {
      const result: any = []
      for (const [id, listing] of Object.entries(listings)) {
        result.push(
          <ListingInput
            classes={classes}
            key={id}
            listing={listing}
            onUpdate={(listing: Listing) => {}}
          />
        )
      }
      return result
    }

    return (
      <Container maxWidth="sm" className={classes.registerContainer}>
        <div className={classes.header}>
          <Grid container direction="column" justify="center" alignItems="center">
            <Typography variant={'h5'}>2. Describe the Properties</Typography>
          </Grid>
        </div>
        <RisingCard className={classes.registerForm}>
          <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
            <Grid item>
              <Typography>What are their names and addresses?</Typography>
            </Grid>
            <Grid item>
              <Typography variant={'body2'}>(You can do this later.)</Typography>
            </Grid>

            {toListingInputs(listings)}

            <Grid item>
              <Button className={classes.nextButton} color={'secondary'} variant={'contained'}>
                Next
              </Button>
            </Grid>
          </Grid>
        </RisingCard>
      </Container>
    )
  }
}

export const RegisterListings = withStyles(styles)(RegisterListingsRaw)
