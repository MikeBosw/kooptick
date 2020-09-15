import React, { useContext } from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import { Helmet } from 'react-helmet'
import { Header } from './Header'
import AssignmentIcon from '@material-ui/icons/Assignment'
import HomeIcon from '@material-ui/icons/Home'
import PeopleAltIcon from '@material-ui/icons/PeopleAlt'
import { navigate } from '@reach/router'

import { BottomNavigation, BottomNavigationAction, makeStyles, Theme } from '@material-ui/core'
import { AuthContext } from '../context/AuthContext'
import { RealtyContext } from '../context/RealtyContext'
import { isUserBrandNew } from '../lib/onboarding'
import { IntegrationContext } from '../context/IntegrationContext'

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
    bottom: '0px',
    width: '100%',
    background: '#384275'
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
  readonly restricted?: boolean
  readonly hideLinks?: boolean
}

const useStyles = makeStyles(styles)

const Filler: React.FunctionComponent<{ showLabel?: boolean }> = () => {
  const classes = useStyles()
  return <div className={classes.grow} />
}

export const Layout = ({ children, hideLinks }: LayoutProps) => {
  const classes = useStyles()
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
  const { userStatus } = useContext(AuthContext)
  const realty = useContext(RealtyContext)
  const integration = useContext(IntegrationContext)
  const showAppBar = userStatus === 'authenticated' && !isUserBrandNew(integration, realty)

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
          style={{
            position: 'fixed'
          }}
          color="primary"
        >
          <Filler />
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
            icon={<AssignmentIcon />}
            className={classes.bottomIcon}
          />
          <BottomNavigationAction
            showLabel
            value={'/app/client'}
            label="Clients"
            icon={<PeopleAltIcon />}
            className={classes.bottomIcon}
          />
          <Filler />
        </BottomNavigation>
      )}
    </main>
  )
}
