import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React from 'react'
import { RisingCard } from './RisingCard'

const styles = (theme: Theme) => ({
  invoiceContainer: {},
  invoiceContent: {}
})

const useStyles = makeStyles(styles)

const InvoicesRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  invoiceId?: string
}> = props => {
  const classes = useStyles()
  const { invoiceId } = props
  return (
    <Container maxWidth="sm" className={classes.invoiceContainer}>
      <RisingCard className={classes.invoiceContent}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          <Grid item>
            <Typography>Hello, world! Invoice id: {invoiceId}</Typography>
          </Grid>
        </Grid>
      </RisingCard>
    </Container>
  )
}

export const Invoices = withStyles(styles)(InvoicesRaw)
