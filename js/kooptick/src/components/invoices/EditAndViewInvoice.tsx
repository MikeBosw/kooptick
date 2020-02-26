import {
  Button,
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
import 'date-fns'
import DateFnsUtils from '@date-io/date-fns'
import { MuiPickersUtilsProvider, KeyboardDatePicker } from '@material-ui/pickers'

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
      width: theme.spacing() * 40
    },
    titleHelperText: {
      textAlign: 'center'
    },
    lineItemsSection: {
      marginBottom: theme.spacing() * 2
    },
    lineItemDatePicker: {
      marginBottom: 0,
      width: theme.spacing() * 17
    },
    lineItemDescription: {
      width: theme.spacing() * 30
    },
    lineItemField: {}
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
  const [newLineItemDate, setNewLineItemDate] = React.useState(new Date())
  const [didSelectDate, setDidSelectDate] = React.useState(false)
  const [newLineItemDescription, setNewLineItemDescription] = React.useState('')
  const [newLineItemFee, setNewLineItemFee] = React.useState('')
  const [isLineItemPending, setLineItemPending] = React.useState(false)
  const [lineItemFeeHelperText, setLineItemFeeHelperText] = React.useState('')
  const [lineItemDescriptionHelperText, setLineItemDescriptionHelperText] = React.useState('')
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
  const client = invoice.client
  const realties = client.invoices_invoiceclient_realties.map(r => r.realties_realty)
  let revenue = 0
  let cleaningFee = 0
  for (const booking of invoice.bookings.map(b => b.bookings_booking)) {
    revenue += booking.revenue
    cleaningFee += booking.cleaning_fee
  }
  const earliestCheckIn = invoice.bookings
    .map(b => b.bookings_booking.start_at)
    .map(d => {
      return d.substring(0, '2014-08-18T21:11:54'.length)
    })
    .sort()
    .find(() => true)
  const latestCheckOut = invoice.bookings
    .map(b => b.bookings_booking.end_at)
    .map(d => {
      return d.substring(0, '2014-08-18T21:11:54'.length)
    })
    .sort()
    .reverse()
    .find(() => true)
  const middleDate =
    earliestCheckIn &&
    latestCheckOut &&
    new Date((new Date(earliestCheckIn).getTime() + new Date(latestCheckOut).getTime()) / 2)
  const defaultLineItemDate = middleDate || new Date()

  return (
    <Container maxWidth="md" className={classes.invoiceContainer}>
      <RisingCard className={classes.invoiceContent}>
        <Typography variant={'h6'} className={classes.headerText}>
          Bill to: {client.first_name} {client.last_name}
        </Typography>
        <Grid container direction={'column'} alignItems={'center'}>
          <Grid item>
            <TextField
              helperText={'You can edit this title.'}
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
              <Typography>
                Subtotal: ${Math.round((revenue - cleaningFee) * 100) / 100.0}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
        <div className={classes.lineItemsSection}>
          <Typography>Line items</Typography>
          <Grid container direction={'row'} spacing={1} justify={'center'} alignItems={'flex-end'}>
            <Grid item>
              <TextField
                error={!!lineItemDescriptionHelperText}
                required={!!lineItemDescriptionHelperText}
                className={classes.lineItemDescription}
                color={'primary'}
                label={'Description'}
                value={newLineItemDescription}
                onChange={evt => {
                  const value = evt.target.value
                  if (value) {
                    setLineItemDescriptionHelperText('')
                  }
                  setNewLineItemDescription(value)
                }}
              />
            </Grid>
            <Grid item>
              <TextField
                error={!!lineItemFeeHelperText}
                required={!!lineItemFeeHelperText}
                className={classes.lineItemField}
                color={'primary'}
                label={'Amount'}
                value={newLineItemFee}
                onChange={evt => {
                  const value = evt.target.value
                  if (value) {
                    setLineItemFeeHelperText('')
                  }
                  if (isNaN(value)) {
                    return
                  }
                  if (Math.round(Number(value) * 100) / 100 !== Number(value)) {
                    setNewLineItemFee(Math.round(Number(value) * 100) / 100)
                    return
                  }
                  setNewLineItemFee(value)
                }}
              />
            </Grid>
            <Grid item>
              <MuiPickersUtilsProvider utils={DateFnsUtils}>
                <KeyboardDatePicker
                  className={classes.lineItemDatePicker}
                  disableToolbar
                  variant="inline"
                  format="yyyy-MM-dd"
                  margin="normal"
                  value={didSelectDate ? newLineItemDate : defaultLineItemDate}
                  onChange={(value: any) => {
                    setDidSelectDate(true)
                    setNewLineItemDate(value)
                  }}
                />
              </MuiPickersUtilsProvider>
            </Grid>
            <Grid item>
              <Button
                disabled={isLineItemPending}
                onClick={() => {
                  if (!newLineItemFee) {
                    setLineItemFeeHelperText('Specify the fee.')
                  }
                  if (!newLineItemDescription) {
                    setLineItemDescriptionHelperText('Enter a description.')
                  }
                  if (!newLineItemFee || !newLineItemDescription) {
                    return
                  }
                  setLineItemFeeHelperText('')
                  setLineItemDescriptionHelperText('')
                  setLineItemPending(true)
                }}
                className={classes.lineItemField}
                color={'primary'}
              >
                Add
              </Button>
            </Grid>
          </Grid>
          {(invoice.customLineItems.length || undefined) && (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                {invoice.customLineItems.map(item => {
                  return (
                    <TableRow key={item.id}>
                      <TableCell>{item.timestamp.substring(0, '2020-01-01'.length)}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>${Math.round(item.cents * 100) / 100.0}</TableCell>
                    </TableRow>
                  )
                })}
              </Table>
            </TableContainer>
          )}
        </div>
        <Typography>Bookings</Typography>
        <TableContainer component={Paper}>
          <Table>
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
              {invoice.bookings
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
