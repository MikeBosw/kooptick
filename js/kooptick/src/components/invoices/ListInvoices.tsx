import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React, { useContext } from 'react'
import { RisingCard } from '../RisingCard'
import { Realty } from '../../services/realtor'
import { AccountingContext } from '../../context/AccountingContext'
import { filterInvoicesByRealty } from '../../services/accountant'

const styles = (theme: Theme) => ({
  invoiceListContainer: {},
  invoiceListContent: {}
})

const useStyles = makeStyles(styles)

const ListInvoicesRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  realty?: Realty
}> = ({ realty }) => {
  const classes = useStyles()
  const { invoices, invoicesLoaded } = useContext(AccountingContext)
  if (!invoicesLoaded) {
    return (
      <Container maxWidth="sm" className={classes.invoiceListContainer}>
        <RisingCard className={classes.invoiceListContent}>Loading invoice details...</RisingCard>
      </Container>
    )
  }
  const invoicesToList = !realty ? [] : filterInvoicesByRealty(invoices, realty)
  return (
    <Container maxWidth="sm" className={classes.invoiceListContainer}>
      <RisingCard className={classes.invoiceListContent}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          <Grid item>
            <Typography>Listing {invoicesToList.length} invoices</Typography>
          </Grid>
        </Grid>
      </RisingCard>
    </Container>
  )
}

export const ListInvoices = withStyles(styles)(ListInvoicesRaw)
