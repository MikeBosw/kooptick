import { Container, Grid, makeStyles, Theme, Typography } from '@material-ui/core'
import React from 'react'
import { RisingCard } from '../RisingCard'

const styles = (theme: Theme) => ({
  hostfullyProgressContainer: {},
  hostfullyProgressContent: {}
})

const useStyles = makeStyles(styles)

export const HostfullyProgress: React.FunctionComponent<{
  default?: boolean
  path?: string
}> = () => {
  const classes = useStyles()
  return (
    <Container maxWidth="sm" className={classes.hostfullyProgressContainer}>
      <RisingCard className={classes.hostfullyProgressContent}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          <Grid item>
            <Typography>Hello, world!</Typography>
          </Grid>
        </Grid>
      </RisingCard>
    </Container>
  )
}
