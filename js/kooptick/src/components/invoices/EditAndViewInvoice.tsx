import {
  Container,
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
import React, { useContext } from 'react'
import { RisingCard } from '../RisingCard'
import { AccountingContext } from '../../context/AccountingContext'

// For the edit invoice page...
// 1. Include custom line items
// 2. Include booking line items
// 3. Custom revenue percentage

const styles = (theme: Theme) => ({
  invoiceContainer: {},
  invoiceContent: {
    padding: theme.spacing() * 2
  },
  headerText: {
    marginBottom: theme.spacing()
  }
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
  if (!invoice) {
    return (
      <Container maxWidth="sm" className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceContent}>There is no such invoice.</RisingCard>
      </Container>
    )
  }
  const client = invoice.invoices_invoiceclient
  const realties = client.invoices_invoiceclient_realties.map(r => r.realties_realty)
  return (
    <Container maxWidth="md" className={classes.invoiceContainer}>
      <RisingCard className={classes.invoiceContent}>
        <Typography variant={'h6'} className={classes.headerText}>
          Invoice for {client.first_name} {client.last_name}
        </Typography>
        <Typography>Bookings</Typography>
        <TableContainer component={Paper}>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell>Check-In</TableCell>
                <TableCell>Check-Out</TableCell>
                <TableCell>Property</TableCell>
                <TableCell align="right">Revenue</TableCell>
                <TableCell align="right">Cleaning Fee</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoice.invoices_invoice_bookings
                .map(b => b.bookings_booking)
                .map(booking => {
                  return (
                    <TableRow key={booking.id}>
                      <TableCell>{booking.start_at.substring(0, '2020-01-01'.length)}</TableCell>
                      <TableCell>{booking.end_at.substring(0, '2020-01-01'.length)}</TableCell>
                      <TableCell>
                        {realties.find(r => r.id === booking.realty_id)?.address}
                      </TableCell>
                      <TableCell align="right">{booking.revenue}</TableCell>
                      <TableCell align="right">{booking.cleaning_fee}</TableCell>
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

export const EditAndViewInvoice = withStyles(styles)(EditAndViewInvoiceRaw)
