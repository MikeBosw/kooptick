import React, { useContext } from 'react'
import { AppBar, Box, createStyles, Grid, Theme, Typography, withStyles } from '@material-ui/core'
import { Link } from 'gatsby'
import { AuthConsumer } from '../context/AuthContext'
import { ServicesContext } from '../context/ServiceContext'

interface HeaderProps {
  readonly title: string
  readonly classes: any
  readonly hideLinks?: boolean
}

const styles = (theme: Theme) =>
  createStyles({
    appBar: {
      paddingRight: theme.spacing()
    },
    welcomeMessage: {
      position: 'absolute',
      left: theme.spacing(),
      height: '100%',
      top: theme.spacing() * 0.5,
      color: '#98a8fd'
    },
    header: {
      textAlign: 'center',
      paddingTop: theme.spacing() * 6,
      paddingBottom: theme.spacing() * 3,
      background: theme.palette.secondary.light,

      flexGrow: 0,
      flexShrink: 1,
      flexBasis: 'auto',
      flexFlow: 'column',
      display: 'flex'
    },
    headerText: {
      fontFamily: 'Modak'
    },
    link: {
      color: theme.palette.primary.contrastText,
      marginLeft: theme.spacing() * 1.5
    }
  })

const HeaderUnstyled = ({ classes, title, hideLinks }: HeaderProps) => {
  const services = useContext(ServicesContext)
  return (
    <Box className={classes.header}>
      <AppBar className={classes.appBar}>
        <Grid container direction={'row'} justify={'flex-end'}>
          {hideLinks ? (
            <Typography>&nbsp;</Typography>
          ) : (
            <AuthConsumer>
              {auth =>
                auth.userStatus === 'authenticated'
                  ? [
                      <Typography
                        key={'username'}
                        variant={'caption'}
                        className={classes.welcomeMessage}
                      >
                        {auth.userInfo!.username}
                      </Typography>,
                      <Link
                        key={'signout'}
                        to={'/'}
                        onClick={() => {
                          services.auth.signOut().then()
                        }}
                      >
                        <Typography className={classes.link}>Sign Out</Typography>
                      </Link>
                    ]
                  : [
                      <Link key="signup" to={'/app/signup'}>
                        <Typography className={classes.link}>Sign Up</Typography>
                      </Link>,

                      <Link key={'signin'} to={'/app/signin'}>
                        <Typography className={classes.link}>Log In</Typography>
                      </Link>
                    ]
              }
            </AuthConsumer>
          )}
        </Grid>
      </AppBar>
      <Typography className={classes.headerText} variant={'h2'} color={'textPrimary'}>
        {title}
      </Typography>
    </Box>
  )
}

export const Header = withStyles(styles)(HeaderUnstyled)
