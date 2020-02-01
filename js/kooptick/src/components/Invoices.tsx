import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React, { useContext } from 'react'
import { RisingCard } from './RisingCard'
import gql from 'graphql-tag'
import { RealtyContext } from '../context/RealtyContext'
import { useQuery } from '@apollo/react-hooks'
import { Booking } from '../services/realtor'
import MaterialTable from 'material-table'

const styles = (theme: Theme) => ({
  invoiceContainer: {},
  invoiceContent: {},
  invoiceHelperText: {},
  invoiceHelperErrorText: {
    color: 'red'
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
    }
  }
`

const useStyles = makeStyles(styles)

const BookingsTable: React.FunctionComponent<{
  bookings: Booking[]
}> = props => {
  const { bookings } = props
  console.log('bookings:', bookings)
  return (
    <MaterialTable<Booking>
      columns={[
        { title: 'Check-In', field: 'start_at' },
        { title: 'Check-Out', field: 'end_at' },
        { title: 'Revenue', field: 'revenue' },
        { title: 'Cleaning Fee', field: 'cleaning_fee' }
      ]}
      data={bookings}
      options={{
        actionsColumnIndex: 4,
        pageSize: Math.min(bookings.length, 20),
        pageSizeOptions: bookings.length < 20 ? [20] : [20, Math.min(bookings.length, 100)]
      }}
      actions={[
        {
          icon: 'description',
          tooltip: 'Include',
          onClick: (event, rowData) => {
            if (!(rowData instanceof Array)) {
              console.log('selected', rowData.id)
            }
          }
        }
      ]}
      title="Select Bookings"
    />
  )
}

const InvoicesRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  realtyId?: string
}> = props => {
  const classes = useStyles()
  const { realtyId } = props

  const { realties, loaded: realtiesLoaded } = useContext(RealtyContext)
  let realty
  if (realtiesLoaded) {
    realty = realties.find(r => r.id === realtyId)
  } else {
    realty = undefined
  }

  const { loading: bookingsLoading, error: bookingsError, data: bookings } = useQuery(
    GET_BOOKINGS,
    {
      onError: error => {
        console.error(`error loading bookings for ${realtyId}:`, error)
      },
      variables: { realtyId: realtyId }
    }
  )

  let helperText, isHelperTextError, bookingsLoaded
  if (!realtiesLoaded) {
    helperText = 'Loading realty details...'
  } else if (!realty) {
    helperText = 'No such listing.'
    isHelperTextError = true
  } else if (bookingsLoading) {
    helperText = `Loading bookings for ${realty.address}...`
  } else if (bookingsError) {
    helperText = `Bookings could not be loaded for ${realty.address}.`
    isHelperTextError = true
  } else if (bookings.bookings_booking.length === 0) {
    helperText = `There are no bookings for ${realty.address}.`
  } else {
    bookingsLoaded = true
  }

  return (
    <Container maxWidth="sm" className={classes.invoiceContainer}>
      <RisingCard className={classes.invoiceContent}>
        <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
          {helperText && (
            <Grid item>
              <Typography
                className={
                  isHelperTextError ? classes.invoiceHelperErrorText : classes.invoiceHelperText
                }
              >
                {helperText}
              </Typography>
            </Grid>
          )}
          {bookingsLoaded && (
            <Grid item>
              <BookingsTable bookings={bookings.bookings_booking} />
            </Grid>
          )}
        </Grid>
      </RisingCard>
    </Container>
  )
}

export const Invoices = withStyles(styles)(InvoicesRaw)
