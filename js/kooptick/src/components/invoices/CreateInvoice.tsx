import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React, { useContext, useState } from 'react'
import { RisingCard } from '../RisingCard'
import gql from 'graphql-tag'
import { RealtyContext } from '../../context/RealtyContext'
import { useQuery } from '@apollo/react-hooks'
import { Booking } from '../../services/realtor'
import MaterialTable from 'material-table'
import Button from '@material-ui/core/Button'

const styles = (theme: Theme) => ({
  invoiceContainer: {},
  invoiceContent: {},
  invoiceHelperText: {},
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
  invoiceHelperErrorText: {
    color: 'red'
  },
  createButton: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    '&:hover': {
      backgroundColor: theme.palette.primary.light,
      color: theme.palette.primary.contrastText
    },
    marginBottom: theme.spacing()
  }
})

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

const BookingsTable: React.FunctionComponent<{
  bookings: Booking[]
  bookingsSelected: Set<string>
  onSelectionChange: (data: Booking, selected: boolean) => void
}> = props => {
  const { bookings: bookingsAll, bookingsSelected, onSelectionChange } = props
  const bookings: (Booking & { tableData?: { checked?: boolean } })[] = []
  for (const b of bookingsAll) {
    /* eslint-disable @typescript-eslint/camelcase */
    bookings.push({
      id: b.id,
      start_at: b.start_at.substring(0, b.start_at.indexOf('T')),
      end_at: b.end_at.substring(0, b.end_at.indexOf('T')),
      revenue: b.revenue,
      cleaning_fee: b.cleaning_fee,
      status: toPrettyStatus(b.import_blob_hostfully?.lead.status || 'unknown'),
      tableData: bookingsSelected.has(b.id) ? { checked: true } : undefined
    })
    /* eslint-enable @typescript-eslint/camelcase */
  }

  return (
    <MaterialTable<Booking & { tableData?: { checked?: boolean } }>
      columns={[
        { title: 'Check-In', field: 'start_at' },
        { title: 'Check-Out', field: 'end_at' },
        { title: 'Revenue', field: 'revenue' },
        { title: 'Cleaning', field: 'cleaning_fee' },
        { title: 'Status', field: 'status' }
      ]}
      data={bookings}
      options={{
        actionsColumnIndex: 4,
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
      title="Select some bookings."
    />
  )
}

const CreateInvoiceRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  realtyId?: string
}> = props => {
  const { realtyId } = props
  const classes = useStyles()
  const [bookingsSelected, setBookingsSelected] = useState(new Map<string, Booking>())
  const { realties, loaded: realtiesLoaded } = useContext(RealtyContext)

  let realty
  if (realtiesLoaded) {
    realty = realties.find(r => r.id === realtyId)
  } else {
    realty = undefined
  }

  let revenue = 0
  let cleaningFee = 0
  for (const booking of bookingsSelected.values()) {
    revenue += booking.revenue
    cleaningFee += booking.cleaning_fee
  }

  const { loading: bookingsLoading, error: bookingsError, data: bookings } = useQuery(
    GET_BOOKINGS,
    {
      onError: error => {
        console.error(`error loading bookings for ${realtyId}:`, error)
      },
      onCompleted: data => {
        console.log('bookings:', data)
      },
      variables: { realtyId: realtyId }
    }
  )

  let helperText
  let isHelperTextError
  let bookingsLoaded
  if (!realtiesLoaded) {
    helperText = 'Loading realty details...'
  } else if (!realty) {
    helperText = 'No such listing.'
    isHelperTextError = true
  } else if (bookingsLoading) {
    helperText = `Loading bookings...`
  } else if (bookingsError) {
    helperText = `Bookings could not be loaded for ${realty.address}.`
    isHelperTextError = true
  } else if (bookings.bookings_booking.length === 0) {
    helperText = `There are no bookings for ${realty.address}.`
  } else {
    bookingsLoaded = true
  }

  return (
    <Container maxWidth={'md'}>
      <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
        {realtiesLoaded && (
          <Grid item>
            <RisingCard className={classes.headerBlob}>
              <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
                <Grid item>
                  <Typography variant={'h6'}>{realty?.address}</Typography>
                </Grid>
                {bookingsLoaded && (
                  <Grid item>
                    <Grid container direction="column" alignItems="center">
                      <Grid item>
                        <Typography>Revenue: ${Math.floor(revenue * 100) / 100}</Typography>
                      </Grid>
                      <Grid item>
                        <Typography>
                          Cleaning Fee: ${Math.floor(cleaningFee * 100) / 100}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Grid>
                )}
                {bookingsLoaded && (
                  <Grid item>
                    <Button
                      disabled={!bookingsSelected || bookingsSelected.size <= 0}
                      className={classes.createButton}
                    >
                      Create Invoice
                    </Button>
                  </Grid>
                )}
                {helperText && (
                  <Grid item>
                    <Typography
                      className={
                        isHelperTextError
                          ? classes.invoiceHelperErrorText
                          : classes.invoiceHelperText
                      }
                    >
                      {helperText}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </RisingCard>
          </Grid>
        )}
        {bookingsLoaded && (
          <Grid item>
            <BookingsTable
              bookings={bookings.bookings_booking}
              bookingsSelected={new Set(bookingsSelected.keys())}
              onSelectionChange={(booking, isSelected) => {
                if (!booking) {
                  return
                }
                const bookingsSelectedNew = new Map(bookingsSelected)
                let somethingChanged = false
                if (isSelected) {
                  if (!bookingsSelectedNew.has(booking.id)) {
                    bookingsSelectedNew.set(booking.id, booking)
                    somethingChanged = true
                  }
                } else {
                  if (bookingsSelectedNew.has(booking.id)) {
                    bookingsSelectedNew.delete(booking.id)
                    somethingChanged = true
                  }
                }
                if (!somethingChanged) {
                  return
                }
                setBookingsSelected(bookingsSelectedNew)
              }}
            />
          </Grid>
        )}
      </Grid>
    </Container>
  )
}

export const CreateInvoice = withStyles(styles)(CreateInvoiceRaw)
