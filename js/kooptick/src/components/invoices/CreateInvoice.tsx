import {
  Container,
  FormHelperText,
  Grid,
  makeStyles,
  Theme,
  Typography,
  withStyles
} from '@material-ui/core'
import React, { useContext, useState } from 'react'
import { RisingCard } from '../RisingCard'
import gql from 'graphql-tag'
import { RealtyContext } from '../../context/RealtyContext'
import { useQuery } from '@apollo/react-hooks'
import { Booking } from '../../services/realtor'
import MaterialTable from 'material-table'
import Button from '@material-ui/core/Button'
import { ApolloError } from 'apollo-client'
import { AccountingContext } from '../../context/AccountingContext'
import { InvoiceClient } from '../../services/accountant'
import { CreateInvoiceClient } from './CreateInvoiceClient'
import { ServicesContext } from '../../context/ServiceContext'
import { AuthContext } from '../../context/AuthContext'
import { Dashboard } from '../Dashboard'
import { navigate } from '@reach/router'

// For the create invoice page...
// 1. Include a date range filter
// 2. The create button stays active after the invoice has been created when there already exists
//    another invoice for the same realty.

const styles = (theme: Theme) => ({
  invoiceContainer: {},
  invoiceContent: {},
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
  bookingsSelectBody: {}
})

// I would prefer to have booking lookups done via some booking-encapsulating thing so as to stay
// consistent with the ServiceContext approach we use in most places but I'm skipping it cuz SHIP

const GET_BOOKINGS = gql`
  query Bookings($realtyId: uuid!) {
    bookings_booking(where: { realty_id: { _eq: $realtyId } }) {
      revenue
      realty_id
      id
      start_at
      end_at
      cleaning_fee
      import_blob_hostfully
    }
  }
`

const toPrettyStatus = (status: string) => {
  const result = status.replace('_', ' ').toLowerCase()
  if (result.startsWith('cancel')) {
    return 'cancelled'
  }
  return result
}

const useStyles = makeStyles(styles)

const HelperTextRaw: React.FunctionComponent<{ helperText?: string; isError: boolean }> = ({
  helperText,
  isError
}) => {
  if (!helperText) {
    return <span />
  }
  return (
    <Grid item>
      <FormHelperText error={isError}>{helperText}</FormHelperText>
    </Grid>
  )
}

const HelperText = withStyles(styles)(HelperTextRaw)

const BookingsTable: React.FunctionComponent<{
  bookings: ReadonlyArray<Booking>
  bookingsSelected: Set<string>
  onSelectionChange: (data: Booking, selected: boolean) => void
}> = props => {
  const classes = useStyles()
  const { bookings: bookingsAll, bookingsSelected, onSelectionChange } = props
  const bookings: (Booking & { tableData?: { checked?: boolean }; dates: string })[] = []
  for (const b of bookingsAll) {
    /* eslint-disable @typescript-eslint/camelcase */
    const start = b.start_at.substring(0, b.start_at.indexOf('T'))
    const end = b.end_at.substring(0, b.end_at.indexOf('T'))
    bookings.push({
      id: b.id,
      start_at: start,
      end_at: end,
      revenue: b.revenue,
      cleaning_fee: b.cleaning_fee,
      status: toPrettyStatus(b.import_blob_hostfully?.lead.status || 'unknown'),
      tableData: bookingsSelected.has(b.id) ? { checked: true } : undefined,
      dates: `${start} to ${end}`
    })
    /* eslint-enable @typescript-eslint/camelcase */
  }

  return (
    <MaterialTable<Booking & { tableData?: { checked?: boolean } }>
      columns={[
        {
          title: 'From',
          field: 'start_at',
          defaultSort: 'desc',
          cellStyle: { padding: '0px' },
          headerStyle: { padding: '0px' }
        },
        {
          title: 'To',
          field: 'end_at',
          defaultSort: 'desc',
          cellStyle: { padding: '0px' },
          headerStyle: { padding: '0px' }
        },
        {
          title: 'Revenue',
          field: 'revenue',
          cellStyle: { padding: '0px', paddingLeft: '12px' },
          headerStyle: { padding: '0px', paddingLeft: '12px' }
        },
        {
          title: 'Cleaning',
          field: 'cleaning_fee',
          cellStyle: { padding: '0px' },
          headerStyle: { padding: '0px' }
        },
        {
          title: 'Status',
          field: 'status',
          cellStyle: { padding: '0px' },
          headerStyle: { padding: '0px' }
        }
      ]}
      data={bookings}
      options={{
        thirdSortClick: false,
        actionsColumnIndex: 3,
        pageSize: Math.min(bookings.length, 100),
        pageSizeOptions: bookings.length < 20 ? [20] : [20, Math.min(bookings.length, 100)],
        selection: true,
        showSelectAllCheckbox: true,
        search: true,
        showTextRowsSelected: false,
        rowStyle: rowData => {
          if (rowData.status !== 'booked') {
            return { backgroundColor: '#DADADA' }
          }
          return { backgroundColor: 'white' }
        }
      }}
      onSelectionChange={(rows, row: Booking & { tableData: { checked?: boolean } }) => {
        onSelectionChange(row, !!(row && row.tableData?.checked))
      }}
      title="Bookings"
    />
  )
}

interface QueryResult<T> {
  loading: boolean
  error?: ApolloError
  data?: T
}

const SelectBookingsHeaderRaw: React.FunctionComponent<{
  data: QueryResult<{ bookings_booking: ReadonlyArray<Booking> }>
  selected: Map<string, Booking>
  client: InvoiceClient
}> = ({ data, selected, client }) => {
  const classes = useStyles()
  const { accountant } = useContext(ServicesContext)
  const { userInfo } = useContext(AuthContext)
  const [saveUnderway, setSaveUnderway] = useState(false)
  const [saveErrorText, setSaveErrorText] = useState('')
  const { loading: bookingsLoading, error: bookingsError, data: bookings } = data

  if (!userInfo) {
    return <span />
  }

  let helperText
  let isHelperTextError
  let bookingsLoaded
  if (bookingsLoading) {
    helperText = `Loading bookings...`
  } else if (bookingsError) {
    helperText = `Bookings could not be loaded for this property.`
    isHelperTextError = true
  } else if (bookings && bookings.bookings_booking.length === 0) {
    helperText = `There are no bookings for this property.`
  } else {
    bookingsLoaded = true
  }

  return (
    <span>
      {bookingsLoaded && (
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
      {bookingsLoaded && (
        <Grid item>
          <Grid container direction="column" alignItems="center" justify={'center'}>
            <Grid item>
              <Button
                disabled={!selected || selected.size <= 0 || saveUnderway}
                className={classes.createButton}
                onClick={async () => {
                  setSaveUnderway(true)
                  const bookings = [...selected.values()]
                  const start = bookings
                    .map(booking => booking.start_at)
                    .sort()[0]
                    .substring(0, '2020-02-01'.length)
                  const end = bookings
                    .map(booking => booking.end_at)
                    .sort()
                    .reverse()[0]
                    .substring(0, '2020-02-01'.length)
                  const result = await accountant.createInvoice({
                    name: `${start} to ${end}`,
                    user: userInfo,
                    client: client,
                    bookings: bookings
                  })
                  setSaveUnderway(false)
                  result
                    .ifFailure(e => {
                      console.log('failed to create invoice:', e)
                      setSaveErrorText("Sorry, that didn't work. Please email help@kooptick.com.")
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
                {!selected || selected.size === 0
                  ? 'No bookings selected.'
                  : selected.size === 1
                  ? '1 booking selected.'
                  : `${selected.size} bookings selected.`}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
      )}
      {!!helperText && <HelperText helperText={helperText} isError={!!isHelperTextError} />}
      {!!saveErrorText && <HelperText helperText={saveErrorText} isError />}
    </span>
  )
}

const SelectBookingsHeader = withStyles(styles)(SelectBookingsHeaderRaw)

const SelectBookingsBodyRaw: React.FunctionComponent<{
  data: QueryResult<{ bookings_booking: ReadonlyArray<Booking> }>
  selected: Map<string, Booking>
  setSelected: React.Dispatch<React.SetStateAction<Map<string, Booking>>>
}> = ({ data, selected, setSelected }) => {
  const classes = useStyles()
  const { loading: bookingsLoading, error: bookingsError, data: bookingsData } = data
  const bookingsLoaded = !(
    bookingsLoading ||
    bookingsError ||
    (bookingsData && bookingsData.bookings_booking.length === 0)
  )
  const bookings = (bookingsData && bookingsData.bookings_booking) || []

  return (
    <span className={classes.bookingsSelectBody}>
      {bookingsLoaded && (
        <Grid item>
          <BookingsTable
            bookings={bookings}
            bookingsSelected={new Set(selected.keys())}
            onSelectionChange={(booking, isSelected) => {
              if (!booking) {
                return
              }
              const selectedNew = new Map(selected)
              let somethingChanged = false
              if (isSelected) {
                if (!selectedNew.has(booking.id)) {
                  selectedNew.set(booking.id, booking)
                  somethingChanged = true
                }
              } else {
                if (selectedNew.has(booking.id)) {
                  selectedNew.delete(booking.id)
                  somethingChanged = true
                }
              }
              if (!somethingChanged) {
                return
              }
              setSelected(selectedNew)
            }}
          />
        </Grid>
      )}
    </span>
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
  const { realties, loaded: realtiesLoaded } = useContext(RealtyContext)
  const { invoiceClients, invoiceClientsLoaded } = useContext(AccountingContext)
  const [bookingsSelected, setBookingsSelected] = useState(new Map<string, Booking>())
  const bookingsData: any = useQuery(GET_BOOKINGS, {
    onError: error => {
      console.error(`error loading bookings for ${realtyId}:`, error)
    },
    onCompleted: data => {
      console.log('bookings:', data)
    },
    variables: { realtyId: realtyId }
  })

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
    <Container maxWidth={'md'}>
      <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
        {realtiesLoaded && (
          <Grid item>
            <RisingCard className={classes.headerBlob}>
              <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
                <Grid item>
                  <Typography variant={'h5'}>{realty?.address}</Typography>
                </Grid>
                {!!currentClient && (
                  <SelectBookingsHeader
                    data={bookingsData}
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
        {!!currentClient && (
          <SelectBookingsBody
            data={bookingsData}
            selected={bookingsSelected}
            setSelected={setBookingsSelected}
          />
        )}
      </Grid>
    </Container>
  )
}

export const CreateInvoice = withStyles(styles)(CreateInvoiceRaw)
