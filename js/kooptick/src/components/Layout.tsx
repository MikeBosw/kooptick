import React from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import { Helmet } from 'react-helmet'
import { Header } from './Header'
import { Theme, withStyles } from '@material-ui/core'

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

      <div className={classes.defaultLayout}>{children}</div>
    </main>
  )
}

export const Layout = withStyles(styles)(LayoutUnstyled)
