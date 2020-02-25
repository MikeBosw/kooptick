import React, { useContext } from 'react'
import { TheemContext } from '../context/TheemContext'
import { AuthContext } from '../context/AuthContext'
import { RealtyContext } from '../context/RealtyContext'
import { Backdrop, Card, Container, Fade, Grid, Modal, Typography } from '@material-ui/core'
import { Theme } from '@material-ui/core/styles'
import { makeStyles } from '@material-ui/styles'

const useStylesWithTheme = (theme: Theme) =>
  makeStyles({
    noOutline: {
      outlineStyle: 'none'
    },
    alertContainer: {
      position: 'relative',
      top: '15vh',
      bottom: '15vh',
      outlineStyle: 'none'
    },
    alertCardGrid: {
      height: '100%'
    },
    alertCard: {
      background: 'transparent',
      color: theme.palette.primary.contrastText,
      height: '15vh',
      border: 0
    }
  })

export const LoadingScreen: React.FunctionComponent<{ title?: string; loading?: boolean }> = ({
  title,
  loading
}) => {
  const classes = useStylesWithTheme(useContext(TheemContext))()
  const authState = useContext(AuthContext)
  const realtyState = useContext(RealtyContext)
  let open: boolean, text: string
  if (authState.userStatus === 'pending' || !realtyState.loaded) {
    open = true
    text = 'Signing you in...'
  } else if (loading) {
    open = true
    text = title || 'Loading...'
  } else {
    open = false
    text = ''
  }
  return (
    <Modal
      open={open}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500
      }}
    >
      <Fade in={open} timeout={200}>
        <Container maxWidth={'sm'} className={classes.alertContainer}>
          <div tabIndex={-1} className={classes.noOutline}>
            <Card className={classes.alertCard} elevation={0}>
              <Grid
                className={classes.alertCardGrid}
                container
                direction="column"
                justify="center"
                alignItems="center"
                spacing={1}
              >
                <Typography variant={'h3'}>{text}</Typography>
              </Grid>
            </Card>
          </div>
        </Container>
      </Fade>
    </Modal>
  )
}
