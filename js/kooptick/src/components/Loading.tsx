import { createStyles, Theme, WithStyles, withStyles } from '@material-ui/core'
import React from 'react'
import { withSpaghetti, WithSpaghetti } from '../context/SpaghettiContext'

const styles = (theme: Theme) =>
  createStyles({
    templateContainer: {
      backgroundColor: theme.palette.primary.main
    }
  })

type LoadingProps = WithSpaghetti &
  WithStyles & {
    text?: string
  }

type LoadingState = {}

class LoadingRaw extends React.Component<LoadingProps, LoadingState> {
  render() {
    const { classes, text } = this.props
    return <div className={classes.loadingContainer}>{text || 'Loading...'}</div>
  }
}

export const Loading = withStyles(styles)(withSpaghetti(LoadingRaw))
