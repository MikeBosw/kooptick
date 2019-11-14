import { createStyles, Theme, WithStyles, withStyles } from '@material-ui/core'
import React from 'react'
import { withSpaghetti, WithSpaghetti } from '../context/SpaghettiContext'

const styles = (theme: Theme) =>
  createStyles({
    templateContainer: {
      backgroundColor: theme.palette.primary.main
    }
  })

type TemplateProps = WithSpaghetti & WithStyles & {}

type TemplateState = {}

class TemplateRaw extends React.Component<TemplateProps, TemplateState> {
  render() {
    const { classes } = this.props
    return <div className={classes.templateContainer}>Hello, world.</div>
  }
}

export const Template = withStyles(styles)(withSpaghetti(TemplateRaw))
