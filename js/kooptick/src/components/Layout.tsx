import React from 'react'
import {graphql, useStaticQuery} from 'gatsby'
import {Helmet} from 'react-helmet'
import {SiteMetadataQuery} from 'generated/types/gatsby'
import {Header} from './Header'
import {Theme, withStyles} from "@material-ui/core";

const styles = (theme: Theme) => ({
  defaultLayout: {
    backgroundImage: `linear-gradient(to bottom, ${theme.palette.secondary.light}, ${theme.palette.primary.light}, ${theme.palette.secondary.dark})`,
    height: '100vh',
    width: '100vw',
  }
});

interface LayoutProps {
  readonly children?: React.ReactNode | readonly React.ReactNode[]
  readonly classes: any;
  readonly restricted?: boolean;
}

const LayoutUnstyled = ({classes, children}: LayoutProps) => {
  const data = useStaticQuery<SiteMetadataQuery>(graphql`
    query SiteMetadata {
      site {
        siteMetadata {
          title
          description
        }
      }
    }
  `);

  return (
      <main>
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
        <Header title={data.site.siteMetadata.title}/>
        <div className={classes.defaultLayout}>
          {children}
        </div>
      </main>
  )
};

export const Layout = withStyles(styles)(LayoutUnstyled);
