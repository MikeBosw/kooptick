import React from 'react'
import { AppBar, Box, createStyles, Grid, Theme, Typography, withStyles } from '@material-ui/core'
import { Link } from 'gatsby'
import { SpaghettiConsumer } from '../containers/Spaghetti'

interface HeaderProps {
  readonly title: string
  readonly classes: any
}

const styles = (theme: Theme) =>
  createStyles({
    appBar: {
      paddingRight: theme.spacing()
    },
    signUpForm: {
      border: '1px solid',
      padding: theme.spacing() * 3
    },
    signUpCtrl: {
      margin: theme.spacing(),
      width: theme.spacing() * 30
    },
    signUpButton: {
      margin: theme.spacing() * 2
    },
    header: {
      textAlign: 'center',
      paddingTop: theme.spacing() * 6,
      paddingBottom: theme.spacing() * 2,
      background: theme.palette.secondary.light
    },
    headerText: {
      fontFamily: 'Modak'
    },
    link: {
      color: theme.palette.primary.contrastText,
      marginLeft: theme.spacing() * 1.5
    }
  })

const HeaderUnstyled = ({ classes, title }: HeaderProps) => (
  <Box className={classes.header}>
    <AppBar className={classes.appBar}>
      <Grid container direction={'row'} justify={'flex-end'}>
        <SpaghettiConsumer>
          {spaghetti =>
            spaghetti && spaghetti!.signedIn() ? (
              <Link to={'/app/signout'}>
                <Typography className={classes.link}>Sign Out</Typography>
              </Link>
            ) : (
              [
                <Link key="signup" to={'/app/signup'}>
                  <Typography className={classes.link}>Sign Up</Typography>
                </Link>,

                <Link key={'signin'} to={'/app/signin'}>
                  <Typography className={classes.link}>Log In</Typography>
                </Link>
              ]
            )
          }
        </SpaghettiConsumer>
      </Grid>
    </AppBar>
    <Typography className={classes.headerText} variant={'h2'} color={'textPrimary'}>
      {title}
    </Typography>
  </Box>
)

export const Header = withStyles(styles)(HeaderUnstyled)
