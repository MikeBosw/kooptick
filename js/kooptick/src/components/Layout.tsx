import React from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import { Helmet } from 'react-helmet'
import { Header } from './Header'
import InfoIcon from '@material-ui/icons/Info'
import HomeIcon from '@material-ui/icons/Home'
import { navigate } from '@reach/router'

import { BottomNavigation, BottomNavigationAction, Theme, withStyles } from '@material-ui/core'
import { AuthContext } from '../context/AuthContext'

const styles = (theme: Theme) => ({
  defaultLayout: {
    backgroundImage: `linear-gradient(to bottom, ${theme.palette.secondary.light}, ${theme.palette.primary.light}, ${theme.palette.secondary.dark})`,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    flexFlow: 'column',
    display: 'flex',
    width: '100vw',
    paddingBottom: theme.spacing() * 2
  },
  main: {
    display: 'flex',
    flexFlow: 'column',
    height: '100vh'
  },
  appBar: {
    top: 'auto',
    bottom: 0,
    width: '100%',
    position: 'fixed',
    backgroundColor: '#404fa3'
  },
  grow: {
    flexGrow: 1
  },
  spacerToCompensateForFloater: {
    height: theme.spacing() * 10,
    top: 'auto',
    bottom: 0,
    width: '100%'
  },
  bottomIcon: {
    color: 'white'
  }
})

interface LayoutProps {
  readonly children?: React.ReactNode | readonly React.ReactNode[]
  readonly classes: any
  readonly restricted?: boolean
  readonly hideLinks?: boolean
}

const LayoutUnstyled = ({ classes, children, hideLinks }: LayoutProps) => {
  const data = useStaticQuery(graphql`
    query SiteMetadata {
      site {
        siteMetadata {
          title
          description
        }
      }
    }
  `)
  const { userStatus } = React.useContext(AuthContext)
  const showAppBar = userStatus === 'authenticated'

  return (
    <main className={classes.main}>
      <Helmet
        titleTemplate={`%s - ${data.site.siteMetadata.title}`}
        defaultTitle={data.site.siteMetadata.title}
        meta={[
          {
            name: 'description',
            content: data.site.siteMetadata.description
          },
          {
            name: 'keywords',
            content: 'gatsby, gatsbyjs, sample, demo, typescript'
          }
        ]}
      />
      <Header title={data.site.siteMetadata.title} hideLinks={hideLinks} />

      <link rel="stylesheet" href="https://fonts.googleapis.com/icon?family=Material+Icons" />

      <div className={classes.defaultLayout}>
        {children}
        {showAppBar && <div className={classes.spacerToCompensateForFloater} />}
      </div>

      {showAppBar && (
        <BottomNavigation
          onChange={(event, newValue) => {
            navigate(newValue).then()
          }}
          className={classes.appBar}
          color="primary"
        >
          <div className={classes.grow} />
          <BottomNavigationAction
            showLabel
            value={'/app/realty'}
            label="Properties"
            icon={<HomeIcon />}
            className={classes.bottomIcon}
          />
          <BottomNavigationAction
            showLabel
            value={'/app/invoice'}
            label="Invoices"
            icon={<InfoIcon />}
            className={classes.bottomIcon}
          />
          <div className={classes.grow} />
        </BottomNavigation>
      )}
    </main>
  )
}

export const Layout = withStyles(styles)(LayoutUnstyled)
