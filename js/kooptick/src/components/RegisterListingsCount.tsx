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
import React, { useContext, useEffect } from 'react'
import { ServicesContext } from '../context/ServiceContext'
import { RealtyStub } from '../services/realtor'
import { AuthContext } from '../context/AuthContext'
import { RealtyContext } from '../context/RealtyContext'
import { navigate } from '@reach/router'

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
    width: theme.spacing() * 13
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
  const authState = useContext(AuthContext)

  const getPrice = (realties: any) => {
    return Math.ceil((realties + 1) / 5) * 6
  }

  const [realtyCount, setRealtyCount] = React.useState<number | ''>(1)
  const [price, setPrice] = React.useState(getPrice(1))
  const [pending, setPending] = React.useState(false)

  const updatePrice = (realties: any) => {
    if (realties === '') {
      return
    }
    setPrice(getPrice(realties))
  }

  const handleInputChange = (event: any) => {
    if (event.target.value === '') {
      setRealtyCount('')
    }
    if (Number(event.target.value) < 1) {
      return
    }
    const newCount = Number(event.target.value || 1)
    setRealtyCount(newCount)
    updatePrice(newCount)
  }

  const handleBlur = () => {
    if (realtyCount < 1) {
      setRealtyCount(1)
      updatePrice(1)
    }
  }

  const onNextClick = async () => {
    const stubs: Array<RealtyStub> = []
    for (let i = 0; i < realtyCount; i++) {
      stubs.push({ name: `Property #${i + 1}`, address: '' })
    }
    setPending(true)
    const creation = services.realtor.create(stubs, authState.userInfo!.id)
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
            <Typography>How many properties do you manage?</Typography>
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
                value={realtyCount}
                variant="outlined"
                margin="dense"
                onChange={handleInputChange}
                onBlur={handleBlur}
                inputProps={{
                  step: 1,
                  min: 1,
                  type: 'number',
                  'aria-labelledby': 'input-slider'
                }}
              />
            </Grid>
          </Grid>
          <Grid item>
            <Typography>${price} per month</Typography>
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
