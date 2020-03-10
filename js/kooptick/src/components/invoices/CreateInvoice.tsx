import {
  Box,
  Card,
  Collapse,
  Container,
  FormControlLabel,
  Grid,
  makeStyles,
  Switch,
  Tab,
  Tabs,
  Theme,
  Typography
} from '@material-ui/core'
import React, { useContext, useEffect, useState } from 'react'
import { RisingCard } from '../RisingCard'
import { RealtyContext } from '../../context/RealtyContext'
import Button from '@material-ui/core/Button'
import { AccountingContext } from '../../context/AccountingContext'
import { toNormalClient } from '../../services/accountant'
import { CreateInvoiceClient } from '../clients/CreateInvoiceClient'
import { ServicesContext } from '../../context/ServiceContext'
import { AuthContext } from '../../context/AuthContext'
import { navigate } from '@reach/router'
import { BOILERPLATE_ERROR_MESSAGE } from '../../lib/words'
import { useWindowDimensions } from '../../lib/browser'
import { BasicColumn, BasicTable } from '../BasicTable'
import { ListRealties } from '../realties/ListRealties'
import DateFnsUtils from '@date-io/date-fns'
import { KeyboardDatePicker, MuiPickersUtilsProvider } from '@material-ui/pickers'
import { SelectInvoiceClient } from '../clients/SelectInvoiceClient'
import { Booking } from '../../entity/realty/Booking'
import { fullNameOf, InvoiceClient } from '../../entity/accounting/InvoiceClient'
import { Realty } from '../../services/realtor'
import { Link } from 'gatsby'

// For the create invoice page...
// 1. Include a date range filter
// 2. The create button stays active after the invoice has been created when there already exists
//    another invoice for the same realty.

const styles = (theme: Theme) => ({
  invoiceContainer: {},
  invoiceContent: {
    padding: theme.spacing() * 2.5,
    paddingLeft: 0,
    paddingRight: 0
  },
  invoiceHeadsUpContent: {
    padding: theme.spacing() * 2.5
  },
  invoiceHeadsUpText: {
    marginTop: theme.spacing(3)
  },
  titleContent: {
    marginLeft: theme.spacing(2.5)
  },
  createInvoiceClientWithTitleEmbedded: {
    marginTop: theme.spacing() * 2
  },
  detailBlob: {
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
    marginTop: theme.spacing() * 1.5,
    marginBottom: theme.spacing() * 1.5
  },
  headerBlob: {
    paddingLeft: theme.spacing(),
    paddingRight: theme.spacing(),
    paddingBottom: theme.spacing(),
    paddingTop: theme.spacing() * 2,
    marginTop: theme.spacing() * 2,
    marginBottom: theme.spacing() * 1.5,
    minWidth: theme.spacing() * 40
  },
  tabPanel: {
    width: theme.spacing() * 40,
    height: theme.spacing() * 50,
    paddingLeft: 0,
    paddingRight: 0
  },
  dateRangeElement: {
    paddingTop: theme.spacing()
  },
  dateRangeContainer: {
    marginBottom: theme.spacing() * 2
  },
  dateRangeFilterContainer: {
    marginRight: theme.spacing() * 3.5
  },
  createOrReuseTabHeader: {
    marginTop: theme.spacing() * 2
  },
  createButton: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    '&:hover': {
      backgroundColor: theme.palette.primary.light,
      color: theme.palette.primary.contrastText
    },
    marginTop: theme.spacing(),
    marginBottom: 0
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
  },
  nonBookedRow: {
    backgroundColor: '#D0D0D0'
  },
  pleaseSelectText: {
    fontSize: theme.typography.h6.fontSize,
    marginBottom: theme.spacing() * 2
  },
  datePicker: {
    width: theme.spacing() * 17
  }
})

const useStyles = makeStyles(styles)

const DatePicker: React.FunctionComponent<{
  defaultDate: Date
  minDate?: Date
  maxDate?: Date
  onChange: (date: Date) => boolean | undefined
}> = ({ defaultDate, onChange, minDate, maxDate }) => {
  const classes = useStyles()
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  return (
    <MuiPickersUtilsProvider utils={DateFnsUtils}>
      <KeyboardDatePicker
        className={classes.datePicker}
        disableToolbar
        variant="inline"
        format="yyyy-MM-dd"
        minDate={minDate}
        maxDate={maxDate}
        margin="normal"
        value={selectedDate || defaultDate}
        onChange={(value: any) => {
          if (onChange(value) !== false) {
            setSelectedDate(value)
          }
        }}
      />
    </MuiPickersUtilsProvider>
  )
}

const TabPanel: React.FunctionComponent<{
  children?: React.ReactNode
  className?: string
  index: any
  value: any
}> = ({ children, index, value, className }) => {
  return (
    <Box className={className} hidden={value !== index} p={3}>
      {children}
    </Box>
  )
}

const DateRangeFilter: React.FunctionComponent<{
  defaultFrom: Date
  defaultTo: Date
  onChange: (from: Date, to: Date) => void
}> = ({ defaultFrom, defaultTo, onChange }) => {
  const classes = useStyles()
  const [fromDate, setFromDate] = useState<Date | undefined>()
  const [toDate, setToDate] = useState<Date | undefined>()
  if (defaultFrom > defaultTo) {
    throw new Error(
      `default from-date must not be greater than default to-date: ${defaultFrom.toISOString()} > ${defaultTo.toISOString()}`
    )
  }
  return (
    <div className={classes.dateRangeFilterContainer}>
      <Grid
        container
        direction={'column'}
        justify={'center'}
        alignItems={'flex-end'}
        alignContent={'center'}
      >
        <Grid item>
          <Grid container direction={'row'} justify={'center'} alignItems={'center'} spacing={1}>
            <Grid item>
              <Typography className={classes.dateRangeElement}>From:</Typography>
            </Grid>
            <Grid item>
              <DatePicker
                defaultDate={defaultFrom}
                maxDate={toDate || defaultTo}
                onChange={date => {
                  if (date > (toDate || defaultTo)) {
                    return false
                  }
                  setFromDate(date)
                  onChange(date, toDate || defaultTo)
                }}
              />
            </Grid>
          </Grid>
        </Grid>
        <Grid item>
          <Grid container direction={'row'} justify={'center'} alignItems={'center'} spacing={1}>
            <Grid item>
              <Typography className={classes.dateRangeElement}>To:</Typography>
            </Grid>
            <Grid item>
              <DatePicker
                defaultDate={defaultTo}
                minDate={fromDate || defaultFrom}
                onChange={date => {
                  if ((fromDate || defaultFrom) > date) {
                    return false
                  }
                  setToDate(date)
                  onChange(fromDate || defaultFrom, date)
                }}
              />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </div>
  )
}

const HelperText: React.FunctionComponent<{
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

const BookingsTable: React.FunctionComponent<{
  bookings: ReadonlyArray<Booking>
  realties: ReadonlyArray<Realty>
  selectionState: [string[], React.Dispatch<React.SetStateAction<string[]>>]
}> = ({ bookings, realties, selectionState }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const realtyById = new Map(realties.map(r => [r.id, r]))
  const singleRealty = new Set(bookings.map(b => b.realtyId)).size === 1
  const bookingRows: Booking[] = []
  for (const b of bookings) {
    /* eslint-disable @typescript-eslint/camelcase */
    const start = b.startAt.substring(0, b.startAt.indexOf('T')).replace(/-/g, '/')
    const end = b.endAt.substring(0, b.endAt.indexOf('T')).replace(/-/g, '/')
    bookingRows.push({
      id: b.id,
      realtyId: b.realtyId,
      startAt: start,
      endAt: end,
      revenue: b.revenue,
      cleaningFee: b.cleaningFee,
      status: b.status
    })
    /* eslint-enable @typescript-eslint/camelcase */
  }

  const toRealtyName = (row: Booking) => {
    return <span>{realtyById.get(row.realtyId)?.name}</span>
  }
  const columns: BasicColumn<Booking>[] = [
    { field: 'startAt', label: size === 'sm' && !singleRealty ? 'Date' : 'From' },
    {
      field: 'endAt',
      label: 'To',
      disableSorting: size === 'sm',
      hidden: size === 'sm' && !singleRealty
    },
    { field: 'revenue', label: 'Revenue', kind: 'dollars', disableSorting: size === 'sm' },
    {
      field: 'cleaningFee',
      label: 'Cleaning',
      kind: 'dollars',
      hidden: size === 'sm',
      disableSorting: size === 'sm'
    },
    { field: 'status', label: 'Status', hidden: size === 'sm' },
    {
      field: 'realtyId',
      label: 'Property',
      hidden: singleRealty,
      render: toRealtyName
    }
  ]

  return (
    <BasicTable<Booking>
      dense={size === 'sm'}
      columnToSortBy={'startAt'}
      columns={columns}
      selectableRows={true}
      rows={bookingRows}
      rowClass={(row, _) => {
        return ((row.status || '').trim() !== 'booked' && classes.nonBookedRow) || undefined
      }}
      sortDirection={'desc'}
      selectionState={selectionState}
    />
  )
}

const SelectBookingsHeader: React.FunctionComponent<{
  data: { bookingsLoaded: boolean; bookings: ReadonlyArray<Booking> }
  selected: string[]
  client: InvoiceClient
}> = ({ data, selected, client }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const { accountant } = useContext(ServicesContext)
  const { userInfo } = useContext(AuthContext)
  const { invoices, invoicesLoaded } = useContext(AccountingContext)
  const [saveUnderway, setSaveUnderway] = useState(false)
  const [saveErrorText, setSaveErrorText] = useState('')
  const { bookingsLoaded, bookings } = data

  if (!userInfo) {
    return <span />
  }

  let helperText
  let isHelperTextError
  let bookingsReady
  if (!bookingsLoaded || !invoicesLoaded) {
    return (
      <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceContent}>
          <Grid container direction={'row'} justify={'center'} alignItems={'center'}>
            <Grid item>
              <Typography variant={'h6'}>Loading bookings...</Typography>
            </Grid>
          </Grid>
        </RisingCard>
      </Container>
    )
  } else if (bookingsLoaded && bookings.length === 0) {
    helperText = `There are no bookings for this property.`
  } else {
    bookingsReady = true
  }
  const onCreateClick = async () => {
    setSaveUnderway(true)
    const selectedBookingIds = new Set([...selected.values()])
    const bookingsSelected = bookings.filter(b => selectedBookingIds.has(b.id))
    const invoiceCount = invoices.length
    const result = await accountant.createInvoice({
      name: `Invoice ${invoiceCount + 1} - ${client.lastName}`,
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
        navigate(`/app/invoice/detail/${invoice.id}`).then()
      })
  }
  const promptText =
    !selected || selected.length === 0
      ? 'Select the booking(s) to include.'
      : selected.length === 1
      ? '1 booking selected.'
      : `${selected.length} bookings selected.`

  return (
    <span>
      {bookingsReady && (
        <Grid item>
          <Grid container direction="column" alignItems="center" justify={'center'}>
            <Grid item>
              <Typography className={classes.pleaseSelectText}>{promptText}</Typography>
            </Grid>
            <Grid item>
              <Button
                disabled={!selected || selected.length <= 0 || saveUnderway}
                className={classes.createButton}
                onClick={onCreateClick}
              >
                Create Invoice
              </Button>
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

const SelectBookingsBody: React.FunctionComponent<{
  data: { bookingsLoaded: boolean; bookings: ReadonlyArray<Booking> }
  selectionState: [string[], React.Dispatch<React.SetStateAction<string[]>>]
}> = ({ data, selectionState }) => {
  const classes = useStyles()
  const { realtiesLoaded, realties } = useContext(RealtyContext)
  const { bookingsLoaded, bookings } = data
  const bookingsReady = realtiesLoaded && bookingsLoaded && bookings.length !== 0

  return (
    (bookingsReady && (
      <Grid item className={classes.bookingsSelectBody}>
        <BookingsTable bookings={bookings} realties={realties} selectionState={selectionState} />
      </Grid>
    )) || <span />
  )
}

function getDefaultDateRange(bookings: ReadonlyArray<Booking>) {
  const now = new Date()
  const checkInDates = bookings.map(b => b.startAt).map(s => new Date(s).getTime())
  const recentCheckIn = [...checkInDates]
    .filter(d => d < now.getTime())
    .sort()
    .map(t => new Date(t))
    .reverse()[0]
  if (recentCheckIn) {
    const recentCheckInStr = recentCheckIn.toISOString()
    const prefix = recentCheckInStr.substring(0, '3000-01-'.length)
    const firstOfMonth = `${prefix}01${recentCheckInStr.substring('3000-01-01'.length)}`
    return { defaultFrom: new Date(firstOfMonth), defaultTo: now }
  }
  const minCheckIn: Date | undefined = [...checkInDates].sort().map(t => new Date(t))[0]
  const maxCheckIn: Date | undefined = [...checkInDates]
    .sort()
    .reverse()
    .map(t => new Date(t))[0]
  return { defaultFrom: minCheckIn, defaultTo: maxCheckIn }
}

const CreateInvoiceTitle: React.FunctionComponent<{
  currentClient?: InvoiceClient
  realty?: Realty
  className?: string
}> = ({ realty, currentClient, className }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  return (
    <div className={className}>
      <Grid container direction={'column'} justify={'center'} alignItems={'flex-start'}>
        <Grid item>
          <Typography variant={'h4'}>{'New Invoice'}</Typography>
          {currentClient && (
            <Typography variant={size === 'sm' ? 'body2' : 'h6'}>
              to {fullNameOf(currentClient)}
            </Typography>
          )}
          {realty && (
            <Typography variant={size === 'sm' ? 'body2' : 'h6'}>for {realty.address}</Typography>
          )}
        </Grid>
      </Grid>
    </div>
  )
}

export const CreateInvoice: React.FunctionComponent<{
  default?: boolean
  path?: string
  realtyId?: string
  clientId?: string
}> = ({ realtyId, clientId }) => {
  const classes = useStyles()
  const { realtor } = useContext(ServicesContext)
  useEffect(() => {
    if (realtyId) {
      realtor.setBookingsSubscriptionRealty(realtyId)
      return () => realtor.clearBookingsSubscription()
    } else if (clientId) {
      realtor.setBookingsSubscriptionClient(clientId)
      return () => realtor.clearBookingsSubscription()
    }
  }, [realtor, realtyId, clientId])
  const {
    realties,
    realtiesLoaded,
    bookingsForOneQuery: bookingsUnfiltered,
    bookingsForOneQueryLoaded: bookingsLoaded
  } = useContext(RealtyContext)
  const { size } = useWindowDimensions()
  const { invoiceClients, invoiceClientsLoaded } = useContext(AccountingContext)
  const [bookingsSelected, setBookingsSelected] = useState<string[]>([])
  const [isFiltering, setFiltering] = useState(false)
  const [selectedMinDate, setSelectedMinDate] = useState<Date | undefined>()
  const [selectedMaxDate, setSelectedMaxDate] = useState<Date | undefined>()
  const [tabIndex, setTabIndex] = useState(0)

  if (realtyId && clientId) {
    throw new Error('either realtyId or clientId may be specified as a prop, but not both')
  }
  if (!realtyId && !clientId) {
    return <ListRealties title={'New Invoice'} subtitle={'Select a property.'} create />
  }
  let realty
  if (realtiesLoaded && realtyId) {
    realty = realties.find(r => r.id === realtyId)
  } else {
    realty = undefined
  }
  let helperText
  let isHelperTextError
  const realtiesForClient =
    realtiesLoaded && clientId ? realties.filter(r => r.client?.id === clientId) : []
  const singleClientRealty =
    realtiesLoaded && clientId && realtiesForClient.length === 1 ? realtiesForClient[0] : undefined
  // we either need to have them create the invoice client (the property owner), or select bookings
  // to include, depending on whether the client's already been created / specified.
  let currentClient: InvoiceClient | undefined
  if (realtyId && realty && invoiceClientsLoaded) {
    currentClient = realty.client
  } else if (clientId && invoiceClientsLoaded) {
    currentClient = invoiceClients.map(toNormalClient).find(client => client.id === clientId)
  }

  if (!realtiesLoaded) {
    return (
      <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceHeadsUpContent}>
          <CreateInvoiceTitle currentClient={currentClient} />
          <Grid container direction={'column'} justify={'center'} alignItems={'center'}>
            <Grid item>
              <div className={classes.invoiceHeadsUpText}>
                <Typography>Loading properties...</Typography>
              </div>
            </Grid>
          </Grid>
        </RisingCard>
      </Container>
    )
  } else if (!invoiceClientsLoaded) {
    return (
      <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceHeadsUpContent}>
          <CreateInvoiceTitle currentClient={currentClient} />
          <Grid container direction={'column'} justify={'center'} alignItems={'center'}>
            <Grid item>
              <div className={classes.invoiceHeadsUpText}>
                <Typography>Preparing invoice details...</Typography>
              </div>
            </Grid>
          </Grid>
        </RisingCard>
      </Container>
    )
  } else if (clientId && realtiesForClient.length === 0) {
    return (
      <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.invoiceContainer}>
        <RisingCard className={classes.invoiceHeadsUpContent}>
          <CreateInvoiceTitle currentClient={currentClient} />
          <Grid container direction={'column'} justify={'center'} alignItems={'center'} spacing={3}>
            <Grid item>
              <div className={classes.invoiceHeadsUpText}>
                <Typography variant={size === 'sm' ? 'body2' : 'body1'}>
                  You have assigned this client no properties.
                </Typography>
              </div>
            </Grid>
            <Grid item>
              <Typography variant={size === 'sm' ? 'body2' : 'body1'}>
                To change that, just go to <Link to={'/app/realty'}>Properties</Link>.
              </Typography>
            </Grid>
          </Grid>
        </RisingCard>
      </Container>
    )
  } else if (realtyId && !realty) {
    helperText = 'No such listing.'
    isHelperTextError = true
  } else if (clientId && !invoiceClients.filter(c => c.id === clientId).length) {
    helperText = 'No such client.'
    isHelperTextError = true
  }
  const { defaultFrom, defaultTo } =
    (bookingsLoaded && currentClient && getDefaultDateRange(bookingsUnfiltered)) || {}
  const getBookingsFiltered = (shouldFilter: boolean) =>
    (bookingsLoaded &&
      bookingsUnfiltered.filter(b => {
        if (!shouldFilter) {
          return true
        }
        const minDate = selectedMinDate || defaultFrom
        const maxDate = selectedMaxDate || defaultTo
        if (minDate && new Date(b.startAt) < minDate) {
          return false
        }
        if (maxDate && new Date(b.startAt) > maxDate) {
          return false
        }
        return true
      })) ||
    []
  const bookings = getBookingsFiltered(isFiltering)
  const entityFound = (realtyId && !!realty) || (clientId && !!currentClient)

  return (
    <Container
      maxWidth={size === 'sm' && currentClient ? 'sm' : 'md'}
      className={classes.invoiceContainer}
    >
      <RisingCard className={classes.invoiceContent}>
        <CreateInvoiceTitle
          className={classes.titleContent}
          realty={(realtyId && realty) || singleClientRealty}
          currentClient={currentClient}
        />
        <Grid container direction="column" justify="center" alignItems="center">
          {(entityFound && invoiceClientsLoaded && !currentClient && invoiceClients.length && (
            <Grid item>
              <Tabs
                className={classes.createOrReuseTabHeader}
                value={tabIndex}
                onChange={(_: any, newValue: any) => setTabIndex(newValue)}
              >
                <Tab label="Create Client" />
                <Tab label="Use Existing" />
              </Tabs>
            </Grid>
          )) ||
            undefined}
          {realtiesLoaded && (currentClient || helperText || undefined) && (
            <Grid item>
              <Card className={classes.headerBlob} elevation={0}>
                <Grid container direction="column" justify="center" alignItems="center" spacing={1}>
                  <Grid item>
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
                </Grid>
              </Card>
            </Grid>
          )}
          {realtyId &&
            !!realty &&
            invoiceClientsLoaded &&
            !currentClient &&
            (invoiceClients.length ? (
              <Grid item>
                <TabPanel className={classes.tabPanel} index={0} value={tabIndex}>
                  <CreateInvoiceClient realty={realty} noTitle embedded />
                </TabPanel>
                <TabPanel className={classes.tabPanel} index={1} value={tabIndex}>
                  <SelectInvoiceClient realty={realty} />
                </TabPanel>
              </Grid>
            ) : (
              <Grid item>
                <CreateInvoiceClient
                  embedded
                  className={classes.createInvoiceClientWithTitleEmbedded}
                  realty={realty}
                  title={'First, who is the client?'}
                />
              </Grid>
            ))}
        </Grid>
        {defaultFrom && defaultTo && (
          <Grid container direction={'column'} justify={'center'} alignItems={'center'}>
            <Grid item>
              <FormControlLabel
                control={
                  <Switch
                    checked={isFiltering}
                    onChange={evt => {
                      setFiltering(evt.target.checked)
                      const bookingsFiltered = getBookingsFiltered(true)
                      setBookingsSelected(
                        bookingsSelected.filter(id => {
                          return !!bookingsFiltered.find(b => b.id === id)
                        })
                      )
                    }}
                    color="primary"
                  />
                }
                label="Filter by date"
              />
            </Grid>
            <Grid item>
              <Collapse in={isFiltering}>
                <div className={classes.dateRangeContainer}>
                  <DateRangeFilter
                    defaultFrom={defaultFrom}
                    defaultTo={defaultTo}
                    onChange={(checkIn, checkOut) => {
                      setSelectedMinDate(checkIn)
                      setSelectedMaxDate(checkOut)
                    }}
                  />
                </div>
              </Collapse>
            </Grid>
          </Grid>
        )}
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
