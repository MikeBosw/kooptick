import {
  Container,
  Fab,
  Grid,
  makeStyles,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Theme,
  Typography,
  withStyles
} from '@material-ui/core'
import AddIcon from '@material-ui/icons/Add'
import React, { useContext } from 'react'
import { RisingCard } from '../RisingCard'
import { Realty } from '../../services/realtor'
import { AccountingContext } from '../../context/AccountingContext'
import { filterInvoicesByRealty } from '../../services/accountant'
import { Link } from 'gatsby'
import { navigate } from '@reach/router'

// include a computed check-in to check-out date range

const styles = (theme: Theme) => ({
  invoiceListContainer: {},
  invoiceListContent: {
    padding: theme.spacing() * 2.5
  },
  headerContainer: {
    marginBottom: theme.spacing() * 2
  },
  addButton: {}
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
  const invoicesToList = !realty ? invoices : filterInvoicesByRealty(invoices, realty)
  return (
    <Container maxWidth="sm" className={classes.invoiceListContainer}>
      <RisingCard className={classes.invoiceListContent}>
        <Grid
          className={classes.headerContainer}
          container
          direction={'row'}
          justify={'space-between'}
          alignItems={'center'}
        >
          <Grid item>
            <Typography variant={'h5'}>
              {realty ? `Invoices: ${realty.address}` : 'Invoices'}
            </Typography>
          </Grid>
          <Grid item>
            <Fab
              size={'small'}
              color="primary"
              className={classes.addButton}
              onClick={async evt => {
                await navigate('create')
              }}
            >
              <AddIcon />
            </Fab>
          </Grid>
        </Grid>
        <TableContainer component={Paper}>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                {!realty && <TableCell>Property</TableCell>}
                <TableCell>Check-In to Check-Out</TableCell>
                <TableCell align="right">Client</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoicesToList.map(invoice => {
                const client = invoice.invoices_invoiceclient
                return (
                  <TableRow key={invoice.id}>
                    <TableCell>
                      <Link to={'/app/invoice/detail/' + invoice.id}>{invoice.name}</Link>
                    </TableCell>
                    {!realty && (
                      <TableCell>
                        {invoice.invoices_invoiceclient.invoices_invoiceclient_realties.map(
                          r => r.realties_realty.address
                        )}
                      </TableCell>
                    )}
                    <TableCell>
                      {!invoice.invoices_invoice_bookings.length
                        ? 'N/A'
                        : invoice.invoices_invoice_bookings
                            .map(b => b.bookings_booking.start_at)
                            .sort()[0]
                            .substring(0, '2020-01-01'.length) +
                          ' to ' +
                          invoice.invoices_invoice_bookings
                            .map(b => b.bookings_booking.end_at)
                            .sort()
                            .reverse()[0]
                            .substring(0, '2020-01-01'.length)}
                    </TableCell>
                    <TableCell align="right">
                      {client.first_name} {client.last_name}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </RisingCard>
    </Container>
  )
}

export const ListInvoices = withStyles(styles)(ListInvoicesRaw)
