import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React from 'react'
import { RisingCard } from './RisingCard'

const styles = (theme: Theme) => ({
  templateContainer: {},
  templateContent: {}
})

const useStyles = makeStyles(styles)

const TemplateRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
}> = () => {
  const classes = useStyles()
  return (
    <Container maxWidth="sm" className={classes.templateContainer}>
      <RisingCard className={classes.templateContent}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          <Grid item>
            <Typography>Hello, world!</Typography>
          </Grid>
        </Grid>
      </RisingCard>
    </Container>
  )
}

export const Template = withStyles(styles)(TemplateRaw)
