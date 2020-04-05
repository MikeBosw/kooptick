import { makeStyles, Theme } from '@material-ui/core'
import React from 'react'
import { Router } from '@reach/router'
import { Integrate } from './onboarding/Integrate'
import { HostfullyProgress } from './onboarding/HostfullyProgress'

const styles = (theme: Theme) => ({
  onboardingContainer: {},
  onboardingContent: {}
})

const useStyles = makeStyles(styles)

export const Onboarding: React.FunctionComponent<{
  default?: boolean
  path?: string
}> = () => {
  const classes = useStyles()
  return (
    <div className={classes.onboardingContainer}>
      <Router>
        <Integrate path={'integrate'} default />
        <HostfullyProgress path={'progress'} />
      </Router>
    </div>
  )
}
