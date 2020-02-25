import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React, { useContext } from 'react'
import { RisingCard } from '../RisingCard'
import { AccountingContext } from '../../context/AccountingContext'

// For the edit invoice page...
// 1. Include custom line items
// 2. Include booking line items
// 3. Custom revenue percentage

const styles = (theme: Theme) => ({
  invoiceContainer: {},
  invoiceContent: {}
})

const useStyles = makeStyles(styles)

const EditAndViewInvoiceRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  invoiceId?: string // has to be a ? because we use reach router to pass in this prop
  nonPathInvoiceId?: string // fall back to this if no invoiceId is provided by reach router
}> = ({ invoiceId: invoiceIdFromPath, nonPathInvoiceId }) => {
  const classes = useStyles()
  const { invoices, invoicesLoaded } = useContext(AccountingContext)
  const invoiceId = invoiceIdFromPath || nonPathInvoiceId
  if (!invoiceId) {
    throw new Error('invoiceId must be specified')
  }
  if (!invoicesLoaded) {
    return (
      <Container maxWidth="sm" className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceContent}>Loading invoice details...</RisingCard>
      </Container>
    )
  }
  const invoice = invoices.find(i => i.id === invoiceId)
  if (invoicesLoaded && !invoice) {
    return (
      <Container maxWidth="sm" className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceContent}>There is no such invoice.</RisingCard>
      </Container>
    )
  }
  return (
    <Container maxWidth="sm" className={classes.invoiceContainer}>
      <RisingCard className={classes.invoiceContent}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          <Grid item>
            <Typography>Viewing and Editing Invoice {invoiceId}</Typography>
          </Grid>
        </Grid>
      </RisingCard>
    </Container>
  )
}

export const EditAndViewInvoice = withStyles(styles)(EditAndViewInvoiceRaw)
