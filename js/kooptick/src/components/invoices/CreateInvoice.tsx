import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React, { useContext, useEffect, useState } from 'react'
import { RisingCard } from '../RisingCard'
import { RealtyContext } from '../../context/RealtyContext'
import { Booking } from '../../services/realtor'
import Button from '@material-ui/core/Button'
import { AccountingContext } from '../../context/AccountingContext'
import { InvoiceClient } from '../../services/accountant'
import { CreateInvoiceClient } from './CreateInvoiceClient'
import { ServicesContext } from '../../context/ServiceContext'
import { AuthContext } from '../../context/AuthContext'
import { Dashboard } from '../Dashboard'
import { navigate } from '@reach/router'
import { BOILERPLATE_ERROR_MESSAGE } from '../../lib/words'
import { useWindowDimensions } from '../../lib/browser'
import { BasicTable } from '../BasicTable'

// For the create invoice page...
// 1. Include a date range filter
// 2. The create button stays active after the invoice has been created when there already exists
//    another invoice for the same realty.

const styles = (theme: Theme) => ({
  invoiceContainer: {},
  invoiceContent: {
    padding: theme.spacing() * 2.5
  },
  detailBlob: {
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
    marginTop: theme.spacing() * 1.5,
    marginBottom: theme.spacing() * 1.5
  },
  headerBlob: {
    color: 'white',
    backgroundColor: 'black',
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
    paddingBottom: theme.spacing(),
    paddingTop: theme.spacing(),
    marginBottom: theme.spacing() * 3,
    minWidth: theme.spacing() * 40
  },
  createButton: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    '&:hover': {
      backgroundColor: theme.palette.primary.light,
      color: theme.palette.primary.contrastText
    },
    marginTop: theme.spacing(),
    marginBottom: theme.spacing()
  },
  bookingsSelectBody: {},
  helperText: {},
  helperTextError: {
    color: 'red'
  },
  helperTextBright: {
    color: 'white'
  },
  helperTextBrightError: {
    color: 'orange'
  }
})

const toPrettyStatus = (status: string) => {
  const result = status.replace('_', ' ').toLowerCase()
  if (result.startsWith('cancel')) {
    return 'cancelled'
  }
  return result
}

const useStyles = makeStyles(styles)

const HelperTextRaw: React.FunctionComponent<{
  helperText?: string
  contrast?: boolean
  isError: boolean
}> = ({ helperText, isError, contrast }) => {
  const classes = useStyles()
  if (!helperText) {
    return <span />
  }
  const className = contrast
    ? isError
      ? classes.helperTextBrightError
      : classes.helperTextBright
    : isError
    ? classes.helperTextError
    : classes.helperText
  return (
    <Grid item>
      <Typography className={className}>{helperText}</Typography>
    </Grid>
  )
}

const HelperText = withStyles(styles)(HelperTextRaw)

const BookingsTable: React.FunctionComponent<{
  bookings: ReadonlyArray<Booking>
  selectionState: [string[], React.Dispatch<React.SetStateAction<string[]>>]
}> = props => {
  const { bookings: bookingsAll, selectionState } = props
  const { size } = useWindowDimensions()
  const bookings: Booking[] = []
  for (const b of bookingsAll) {
    /* eslint-disable @typescript-eslint/camelcase */
    const start = b.start_at.substring(0, b.start_at.indexOf('T')).replace(/-/g, '/')
    const end = b.end_at.substring(0, b.end_at.indexOf('T')).replace(/-/g, '/')
    bookings.push({
      id: b.id,
      start_at: start,
      end_at: end,
      revenue: b.revenue,
      cleaning_fee: b.cleaning_fee,
      status: toPrettyStatus(b.import_blob_hostfully?.lead.status || 'unknown')
    })
    /* eslint-enable @typescript-eslint/camelcase */
  }

  return (
    <BasicTable<Booking>
      dense={size === 'sm'}
      columnToSortBy={'start_at'}
      columns={[
        { field: 'start_at', label: 'From' },
        { field: 'end_at', label: 'To' },
        { field: 'revenue', label: 'Revenue', numeric: true },
        { field: 'cleaning_fee', label: 'Cleaning', numeric: true },
        { field: 'status', label: 'Status' }
      ]}
      selectableRows={true}
      rows={bookings}
      sortDirection={'desc'}
      selectionState={selectionState}
    />
  )
}

const SelectBookingsHeaderRaw: React.FunctionComponent<{
  data: { bookingsLoaded: boolean; bookings: ReadonlyArray<Booking> }
  selected: string[]
  client: InvoiceClient
}> = ({ data, selected, client }) => {
  const classes = useStyles()
  const { accountant } = useContext(ServicesContext)
  const { userInfo } = useContext(AuthContext)
  const [saveUnderway, setSaveUnderway] = useState(false)
  const [saveErrorText, setSaveErrorText] = useState('')
  const { bookingsLoaded, bookings } = data

  if (!userInfo) {
    return <span />
  }

  let helperText
  let isHelperTextError
  let bookingsReady
  if (!bookingsLoaded) {
    helperText = `Loading bookings...`
  } else if (bookingsLoaded && bookings.length === 0) {
    helperText = `There are no bookings for this property.`
  } else {
    bookingsReady = true
  }

  return (
    <span>
      {bookingsReady && (
        <Grid item>
          <Grid container direction="column" alignItems="center">
            <Grid item>
              <Typography variant={'h6'}>
                {client.first_name} {client.last_name}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
      )}
      {bookingsReady && (
        <Grid item>
          <Grid container direction="column" alignItems="center" justify={'center'}>
            <Grid item>
              <Button
                disabled={!selected || selected.length <= 0 || saveUnderway}
                className={classes.createButton}
                onClick={async () => {
                  setSaveUnderway(true)
                  const selectedBookingIds = new Set([...selected.values()])
                  const bookingsSelected = bookings.filter(b => selectedBookingIds.has(b.id))
                  const start = bookingsSelected
                    .map(booking => booking.start_at)
                    .sort()[0]
                    .substring(0, '2020-02-01'.length)
                    .replace(/-/g, '/')
                  const end = bookingsSelected
                    .map(booking => booking.end_at)
                    .sort()
                    .reverse()[0]
                    .substring(0, '2020-02-01'.length)
                    .replace(/-/g, '/')
                  const result = await accountant.createInvoice({
                    name: `${start} to ${end}`,
                    user: userInfo,
                    client: client,
                    bookings: bookingsSelected
                  })
                  setSaveUnderway(false)
                  result
                    .ifFailure(e => {
                      console.log('failed to create invoice:', e)
                      setSaveErrorText(BOILERPLATE_ERROR_MESSAGE)
                    })
                    .ifOk(invoice => {
                      navigate(`detail/${invoice.id}`).then()
                    })
                }}
              >
                Create Invoice
              </Button>
            </Grid>
            <Grid item>
              <Typography>
                {!selected || selected.length === 0
                  ? 'Please select one or more bookings.'
                  : selected.length === 1
                  ? '1 booking selected.'
                  : `${selected.length} bookings selected.`}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
      )}
      {!!helperText && (
        <HelperText contrast helperText={helperText} isError={!!isHelperTextError} />
      )}
      {!!saveErrorText && <HelperText contrast helperText={saveErrorText} isError />}
    </span>
  )
}

const SelectBookingsHeader = withStyles(styles)(SelectBookingsHeaderRaw)

const SelectBookingsBodyRaw: React.FunctionComponent<{
  data: { bookingsLoaded: boolean; bookings: ReadonlyArray<Booking> }
  selectionState: [string[], React.Dispatch<React.SetStateAction<string[]>>]
}> = ({ data, selectionState }) => {
  const classes = useStyles()
  const { bookingsLoaded, bookings } = data
  const bookingsReady = bookingsLoaded && bookings.length !== 0

  return (
    (bookingsReady && (
      <Grid item className={classes.bookingsSelectBody}>
        <BookingsTable bookings={bookings} selectionState={selectionState} />
      </Grid>
    )) || <span />
  )
}

const SelectBookingsBody = withStyles(styles)(SelectBookingsBodyRaw)

const CreateInvoiceRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  realtyId?: string
}> = props => {
  const { realtyId } = props
  const classes = useStyles()
  const { realtor } = useContext(ServicesContext)
  useEffect(() => {
    if (realtyId) {
      realtor.setBookingsSubscription(realtyId)
      return () => realtor.clearBookingsSubscription()
    }
  }, [])
  const {
    realties,
    realtiesLoaded,
    bookingsForOneRealty: bookings,
    bookingsForOneRealtyLoaded: bookingsLoaded
  } = useContext(RealtyContext)
  const { size } = useWindowDimensions()
  const { invoiceClients, invoiceClientsLoaded } = useContext(AccountingContext)
  const [bookingsSelected, setBookingsSelected] = useState<string[]>([])

  if (!realtyId) {
    return <Dashboard title={'Select a Property'} create />
  }
  let realty
  if (realtiesLoaded) {
    realty = realties.find(r => r.id === realtyId)
  } else {
    realty = undefined
  }
  let helperText
  let isHelperTextError
  if (!realtiesLoaded) {
    helperText = 'Loading realty details...'
  } else if (!invoiceClientsLoaded) {
    helperText = 'Loading invoicing details...'
  } else if (!realty) {
    helperText = 'No such listing.'
    isHelperTextError = true
  }
  // we either need to have them create the invoice client (the name of the property owner), or
  // select bookings to include, depending on whether the client's already been created/specified.
  let currentClient: InvoiceClient | undefined
  if (realty && invoiceClientsLoaded) {
    for (const invoiceClient of invoiceClients) {
      for (const invoiceRealty of invoiceClient.invoices_invoiceclient_realties) {
        if (invoiceRealty.realties_realty.id === realtyId) {
          // ASSUMPTION: only one client per realty - at least for now
          currentClient = invoiceClient
          break
        }
      }
    }
  }

  return (
    <Container
      maxWidth={size === 'sm' && currentClient ? 'sm' : 'md'}
      className={classes.invoiceContainer}
    >
      <RisingCard className={classes.invoiceContent}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          <Grid container direction={'column'} justify={'center'} alignItems={'flex-start'}>
            <Grid item>
              <Typography variant={'h4'}>{'New Invoice'}</Typography>
            </Grid>
          </Grid>
          {realtiesLoaded && (
            <Grid item>
              <RisingCard className={classes.headerBlob}>
                <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
                  <Grid item>
                    <Typography variant={'h5'}>{realty?.address}</Typography>
                  </Grid>
                  {!!currentClient && (
                    <SelectBookingsHeader
                      data={{ bookingsLoaded, bookings }}
                      selected={bookingsSelected}
                      client={currentClient}
                    />
                  )}
                  {!!helperText && (
                    <HelperText helperText={helperText} isError={!!isHelperTextError} />
                  )}
                </Grid>
              </RisingCard>
            </Grid>
          )}
          {!!realty && invoiceClientsLoaded && !currentClient && (
            <CreateInvoiceClient realty={realty} />
          )}
        </Grid>
        {!!currentClient && (
          <SelectBookingsBody
            data={{ bookingsLoaded, bookings }}
            selectionState={[bookingsSelected, setBookingsSelected]}
          />
        )}
      </RisingCard>
    </Container>
  )
}

export const CreateInvoice = withStyles(styles)(CreateInvoiceRaw)
