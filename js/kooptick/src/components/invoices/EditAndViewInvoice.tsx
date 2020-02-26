import {
  Container,
  createStyles,
  Grid,
  makeStyles,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Theme,
  Typography,
  withStyles
} from '@material-ui/core'
import React, { useContext, useEffect, useState } from 'react'
import { RisingCard } from '../RisingCard'
import { AccountingContext } from '../../context/AccountingContext'
import { ServicesContext } from '../../context/ServiceContext'

// For the edit invoice page...
// 1. Include custom line items
// 2. Include booking line items
// 3. Custom revenue percentage

const styles = (theme: Theme) =>
  createStyles({
    invoiceContainer: {},
    invoiceContent: {
      padding: theme.spacing() * 2
    },
    summaryContainer: {
      marginTop: theme.spacing() * 2,
      marginBottom: theme.spacing() * 3
    },
    headerText: {
      marginBottom: theme.spacing()
    },
    titleText: {
      textAlign: 'center',
      fontSize: theme.typography.h5.fontSize,
      width: theme.spacing() * 50
    },
    titleHelperText: {
      textAlign: 'center'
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
  const [title, setTitle] = useState('')
  const [editedTitle, setEditedTitle] = useState(false)
  const [waitedForJustCreatedInvoice, setWaitedForJustCreatedInvoice] = useState(false)
  const { invoices, invoicesLoaded } = useContext(AccountingContext)
  const { accountant } = useContext(ServicesContext)
  useEffect(() => {
    const timer = setTimeout(() => {
      setWaitedForJustCreatedInvoice(true)
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  const invoiceId = invoiceIdFromPath || nonPathInvoiceId
  if (!invoiceId) {
    throw new Error('invoiceId must be specified')
  }
  if (!invoicesLoaded) {
    return (
      <Container maxWidth="sm" className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceContent}>
          <Typography>Loading invoice details...</Typography>
        </RisingCard>
      </Container>
    )
  }
  const invoice = invoices.find(i => i.id === invoiceId)
  if (!invoice && !waitedForJustCreatedInvoice) {
    return (
      <Container maxWidth="sm" className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceContent}>
          <Typography>Loading invoice details...</Typography>
        </RisingCard>
      </Container>
    )
  }
  if (!invoice) {
    return (
      <Container maxWidth="sm" className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceContent}>
          <Typography>There is no such invoice.</Typography>
        </RisingCard>
      </Container>
    )
  }
  const client = invoice.invoices_invoiceclient
  const realties = client.invoices_invoiceclient_realties.map(r => r.realties_realty)
  let revenue = 0
  let cleaningFee = 0
  for (const booking of invoice.invoices_invoice_bookings.map(b => b.bookings_booking)) {
    revenue += booking.revenue
    cleaningFee += booking.cleaning_fee
  }

  return (
    <Container maxWidth="md" className={classes.invoiceContainer}>
      <RisingCard className={classes.invoiceContent}>
        <Typography variant={'h6'} className={classes.headerText}>
          To: {client.first_name} {client.last_name}
        </Typography>
        <Grid container direction={'column'} alignItems={'center'}>
          <Grid item>
            <TextField
              helperText={'You can edit this title in place.'}
              FormHelperTextProps={{ className: classes.titleHelperText }}
              value={editedTitle ? title : invoice.name}
              onFocus={() => {
                if (!editedTitle) {
                  setTitle(invoice.name)
                  setEditedTitle(true)
                }
              }}
              onChange={evt => {
                if (!evt.target.value) {
                  setTitle('')
                } else {
                  setTitle(evt.target.value)
                }
              }}
              inputProps={{
                className: classes.titleText
              }}
              onBlur={async () => {
                const { name, ...allButName } = invoice
                const newTitle = title.trim()
                if (!newTitle) {
                  setTitle(invoice.name)
                  return
                }
                if (newTitle === invoice.name) {
                  return
                }
                await accountant.updateInvoice({ name: newTitle, ...allButName })
              }}
            />
          </Grid>
          <Grid container direction={'row'} alignItems={'flex-start'} justify={'flex-start'}>
            <Grid item className={classes.summaryContainer}>
              <Typography>Revenue: ${revenue}</Typography>
              <Typography>Cleaning fees: ${cleaningFee}</Typography>
              <Typography>Subtotal: ${revenue - cleaningFee}</Typography>
            </Grid>
          </Grid>
        </Grid>
        <Typography>Bookings</Typography>
        <TableContainer component={Paper}>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell>Check-In</TableCell>
                <TableCell>Check-Out</TableCell>
                {realties.length > 1 && <TableCell>Property</TableCell>}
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
                      {realties.length > 1 && (
                        <TableCell>
                          {realties.find(r => r.id === booking.realty_id)?.address}
                        </TableCell>
                      )}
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
