import {
  Button,
  Container,
  createStyles,
  FormHelperText,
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
  Typography
} from '@material-ui/core'
import React, { useContext, useEffect, useState } from 'react'
import { RisingCard } from '../RisingCard'
import { AccountingContext } from '../../context/AccountingContext'
import { ServicesContext } from '../../context/ServiceContext'
import 'date-fns'
import DateFnsUtils from '@date-io/date-fns'
import { KeyboardDatePicker, MuiPickersUtilsProvider } from '@material-ui/pickers'
import { CustomLineItem, Invoice } from '../../services/accountant'
import { toDollarFriendly } from '../../lib/money'
import { dateFromIso } from '../../lib/datetimes'
import { useWindowDimensions } from '../../lib/browser'
import { RealtyContext } from '../../context/RealtyContext'
import { ManagementFeeFormulaStub } from '../../entity/preference/ManagementFeeFormula'
import { AuthContext } from '../../context/AuthContext'

// For the edit invoice page...
// 1. Include booking line items
// 2. Custom revenue percentage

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
      marginTop: theme.spacing() * 4,
      marginBottom: theme.spacing() * 2
    },
    bookingsSection: {},
    lineItemDatePicker: {
      marginBottom: 0,
      width: theme.spacing() * 17
    },
    lineItemDescription: {
      width: theme.spacing() * 30
    },
    lineItemField: {},
    summarySection: {},
    lineItemSpacerDiv: {
      marginBottom: theme.spacing() * 2
    },
    bookingsSpacerDiv: {
      marginBottom: theme.spacing()
    },
    smallCell: {
      padding: theme.spacing() * 0.5,
      fontSize: theme.typography.body2.fontSize
    },
    normalCell: {}
  })

const useStyles = makeStyles(styles)

const compareDates = (a: { readonly timestamp: string }, b: { readonly timestamp: string }) => {
  if (a.timestamp < b.timestamp) {
    return -1
  }
  if (a.timestamp > b.timestamp) {
    return 1
  }
  return 0
}

const LineItems: React.FunctionComponent<{
  invoice: Invoice
  setLineItemsWithJustAdded: React.Dispatch<React.SetStateAction<CustomLineItem[]>>
}> = ({ invoice, setLineItemsWithJustAdded }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const { accountant } = useContext(ServicesContext)
  const [newLineItemDate, setNewLineItemDate] = React.useState(new Date())
  const [didSelectDate, setDidSelectDate] = React.useState(false)
  const [newLineItemDescription, setNewLineItemDescription] = React.useState('')
  const [newLineItemFee, setNewLineItemFee] = React.useState('')
  const [isLineItemPending, setLineItemPending] = React.useState(false)
  const [lineItemFeeHelperText, setLineItemFeeHelperText] = React.useState('')
  const [lineItemDescriptionHelperText, setLineItemDescriptionHelperText] = React.useState('')
  const [lineItemErrorText, setLineItemErrorText] = React.useState('')
  const [justAddedLineItem, setJustAddedLineItem] = React.useState()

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
  let lineItems: CustomLineItem[]
  if (
    justAddedLineItem &&
    !invoice.customLineItems.find(item => item.id === justAddedLineItem.id)
  ) {
    lineItems = [justAddedLineItem, ...invoice.customLineItems].sort(compareDates)
  } else {
    lineItems = [...invoice.customLineItems].sort(compareDates)
  }
  return (
    <div className={classes.lineItemsSection}>
      <Grid
        container
        direction={size === 'sm' ? 'column' : 'row'}
        spacing={size === 'sm' ? 2 : 1}
        justify={'center'}
        alignItems={size === 'sm' ? 'center' : 'flex-end'}
      >
        <Grid item>
          <TextField
            size={size === 'sm' ? 'small' : 'medium'}
            error={!!lineItemDescriptionHelperText}
            disabled={isLineItemPending}
            required={!!lineItemDescriptionHelperText}
            className={size !== 'sm' ? classes.lineItemDescription : undefined}
            color={'primary'}
            label={'Description'}
            value={newLineItemDescription}
            onFocus={() => setLineItemDescriptionHelperText('')}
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
            size={size === 'sm' ? 'small' : 'medium'}
            error={!!lineItemFeeHelperText}
            disabled={isLineItemPending}
            required={!!lineItemFeeHelperText}
            className={classes.lineItemField}
            color={'primary'}
            label={'Amount'}
            value={newLineItemFee}
            onFocus={() => setLineItemFeeHelperText('')}
            onChange={evt => {
              const value = evt.target.value
              if (value) {
                setLineItemFeeHelperText('')
              }
              if (isNaN(value as any)) {
                return
              }
              if (Math.round(Number(value) * 100) / 100 !== Number(value)) {
                setNewLineItemFee(String(Math.round(Number(value) * 100) / 100))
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
              disabled={isLineItemPending}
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
            size={size === 'sm' ? 'small' : 'medium'}
            disabled={isLineItemPending}
            onClick={async () => {
              if (!newLineItemFee) {
                setLineItemFeeHelperText('Specify the fee.')
              }
              if (!newLineItemDescription) {
                setLineItemDescriptionHelperText('Enter a description.')
              }
              if (!newLineItemFee || !newLineItemDescription) {
                return
              }
              setLineItemPending(true)
              const result = await accountant.createCustomLineItem({
                invoiceId: invoice.id,
                name: newLineItemDescription,
                timestamp: newLineItemDate.toISOString(),
                cents: Number(newLineItemFee) * 100
              })
              result
                .ifOk(newItem => {
                  setJustAddedLineItem(newItem)
                  setLineItemsWithJustAdded([newItem, ...lineItems])
                  setNewLineItemDescription('')
                  setNewLineItemFee('')
                  setLineItemPending(false)
                })
                .ifFailure(error => {
                  console.error('error adding line item:', error)
                  setLineItemErrorText('An error occurred. Please contact help@kooptick.com.')
                  setLineItemPending(false)
                })
            }}
            className={classes.lineItemField}
            color={'primary'}
          >
            Add Line Item
          </Button>
        </Grid>
      </Grid>
      <div className={classes.lineItemSpacerDiv} />
      <Grid container direction={'column'} alignItems={lineItems.length ? 'flex-start' : 'center'}>
        <Typography>
          {lineItems.length ? 'Line items' : 'You have not added any line items yet.'}
        </Typography>
      </Grid>
      {lineItemErrorText && <FormHelperText error={true}>{lineItemErrorText}</FormHelperText>}
      {(lineItems.length || undefined) && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lineItems.map(item => {
                return (
                  <TableRow key={item.id}>
                    <TableCell>{dateFromIso(item.timestamp)}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell align="right">${toDollarFriendly(item.cents / 100.0)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </div>
  )
}

const Bookings: React.FunctionComponent<{ invoice: Invoice }> = ({ invoice }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const cellClass = size === 'sm' ? classes.smallCell : classes.normalCell
  const realtyIds = new Set(invoice.bookings.map(booking => booking.bookings_booking.realty_id))
  const realties = invoice.client.invoices_invoiceclient_realties.map(r => r.realties_realty)
  return (
    <div className={classes.bookingsSection}>
      <Typography>Bookings</Typography>
      <div className={classes.bookingsSpacerDiv} />
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell className={cellClass}>Check-In</TableCell>
              <TableCell className={cellClass}>Check-Out</TableCell>
              {realtyIds.size > 1 && <TableCell>Property</TableCell>}
              <TableCell className={cellClass} align="right">
                Revenue
              </TableCell>
              <TableCell className={cellClass} align="right">
                {size === 'sm' ? 'Cleaning' : 'Cleaning Fee'}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoice.bookings
              .map(b => b.bookings_booking)
              .map(booking => {
                return (
                  <TableRow key={booking.id}>
                    <TableCell className={cellClass}>{dateFromIso(booking.start_at)}</TableCell>
                    <TableCell className={cellClass}>{dateFromIso(booking.end_at)}</TableCell>
                    {realtyIds.size > 1 && (
                      <TableCell className={cellClass}>
                        {realties.find(r => r.id === booking.realty_id)?.address}
                      </TableCell>
                    )}
                    <TableCell className={cellClass} align="right">
                      ${toDollarFriendly(booking.revenue)}
                    </TableCell>
                    <TableCell className={cellClass} align="right">
                      ${toDollarFriendly(booking.cleaning_fee)}
                    </TableCell>
                  </TableRow>
                )
              })}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  )
}

const Summary: React.FunctionComponent<{
  invoice: Invoice
  lineItemsWithJustAdded: CustomLineItem[]
}> = ({ invoice, lineItemsWithJustAdded }) => {
  const classes = useStyles()
  const [title, setTitle] = useState('')
  const [editedTitle, setEditedTitle] = useState(false)
  const { userInfo } = useContext(AuthContext)
  const { accountant, realtor } = useContext(ServicesContext)
  const { realties, realtiesLoaded } = useContext(RealtyContext)
  const [selectedFeePct, setSelectedFeePct] = useState<string | undefined>()

  if (!userInfo) {
    return <span />
  }
  if (!realtiesLoaded) {
    throw new Error('this component must only be rendered once realties are loaded')
  }
  const realtiesInvoiced = [
    ...new Set(
      invoice.bookings.map(b => {
        return b.bookings_booking.realty_id
      })
    )
  ]
    .map(id => {
      return realties.find(r => r.id === id)
    })
    .filter(r => {
      return !!r
    })
  console.log('realties invoiced:', realtiesInvoiced)
  const formula = realtiesInvoiced
    .map(r => {
      return r?.managementFeeFormula
    })
    .find(() => true)
  console.log('formula found:', formula)
  const managementPercentage =
    selectedFeePct !== undefined ? Number(selectedFeePct) : formula ? formula.percentage : 20
  console.log('management fee:', managementPercentage)
  let revenue = 0
  let cleaningFee = 0
  let adjustments = 0
  for (const booking of invoice.bookings.map(b => b.bookings_booking)) {
    revenue += booking.revenue
    cleaningFee += booking.cleaning_fee
  }
  const lineItems =
    lineItemsWithJustAdded.length <= invoice.customLineItems.length
      ? invoice.customLineItems
      : lineItemsWithJustAdded
  for (const lineItem of lineItems) {
    adjustments += lineItem.cents
  }
  adjustments = adjustments / 100.0
  const managementFee = (revenue - cleaningFee) * (managementPercentage / 100.0)
  const subtotal = revenue - cleaningFee - adjustments - managementFee

  return (
    <div className={classes.summarySection}>
      <Grid container direction={'column'}>
        <Grid item>
          <Typography variant={'h6'} className={classes.headerText}>
            Bill to: {invoice.client.first_name} {invoice.client.last_name}
          </Typography>
        </Grid>
        <Grid item>
          <TextField
            style={{ width: '120px' }}
            inputProps={{ style: { textAlign: 'right' } }}
            variant={'filled'}
            size={'small'}
            label={'Management Fee %'}
            value={managementPercentage}
            onChange={evt => {
              const value = evt.target.value
              if (isNaN(value as any)) {
                return
              }
              setSelectedFeePct(value)
            }}
            onBlur={async () => {
              if (selectedFeePct === undefined) {
                return
              }
              if (formula) {
                if (formula.percentage === Number(selectedFeePct)) {
                  return
                }
                const result = await accountant.updateManagementFeeFormula({
                  id: formula.id,
                  userId: formula.userId,
                  percentage: Number(selectedFeePct)
                })
                result.ifFailure(error => console.error('could not update formula:', error))
              } else {
                const stub: ManagementFeeFormulaStub = {
                  userId: userInfo.id,
                  percentage: Number(selectedFeePct)
                }
                const result = await accountant.createManagementFeeFormula(stub)
                const newFormula = result.orElseThrow()
                for (const realty of realtiesInvoiced) {
                  if (!realty) {
                    continue
                  }
                  const { managementFeeFormula: ignored, ...theRest } = realty
                  const step = await realtor.updateManagementFeeFormula(
                    {
                      managementFeeFormula: newFormula,
                      ...theRest
                    },
                    userInfo.id
                  )
                  step.ifFailure(error => console.error("could not set realty's formula:", error))
                }
              }
            }}
          />
        </Grid>
      </Grid>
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
        <Grid
          container
          direction={'column'}
          alignItems={'flex-start'}
          justify={'flex-start'}
          spacing={1}
          className={classes.summaryContainer}
        >
          <Grid item>
            <Typography variant={'subtitle2'}>Revenue: ${toDollarFriendly(revenue)}</Typography>
            <Typography variant={'subtitle2'}>
              Cleaning fees: ${toDollarFriendly(cleaningFee)}
            </Typography>
            <Typography variant={'subtitle2'}>
              Additional fees: ${toDollarFriendly(adjustments)}
            </Typography>
            <Typography variant={'subtitle2'}>
              Management fee: ${toDollarFriendly(managementFee)}
            </Typography>
          </Grid>
          <Grid item>
            <Typography variant={'subtitle2'}>Subtotal: ${toDollarFriendly(subtotal)}</Typography>
          </Grid>
        </Grid>
      </Grid>
    </div>
  )
}

export const EditAndViewInvoice: React.FunctionComponent<{
  default?: boolean
  path?: string
  invoiceId?: string // has to be a ? because we use reach router to pass in this prop
  nonPathInvoiceId?: string // fall back to this if no invoiceId is provided by reach router
}> = ({ invoiceId: invoiceIdFromPath, nonPathInvoiceId }) => {
  const classes = useStyles()
  const [waitedForJustCreatedInvoice, setWaitedForJustCreatedInvoice] = useState(false)
  const [lineItemsWithJustAdded, setLineItemsWithJustAdded] = useState([])
  const { invoices, invoicesLoaded } = useContext(AccountingContext)
  const { realtiesLoaded } = useContext(RealtyContext)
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
  if (!invoicesLoaded || !realtiesLoaded) {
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

  return (
    <Container maxWidth="md" className={classes.invoiceContainer}>
      <RisingCard className={classes.invoiceContent}>
        <Summary invoice={invoice} lineItemsWithJustAdded={lineItemsWithJustAdded} />
        <Bookings invoice={invoice} />
        <LineItems invoice={invoice} setLineItemsWithJustAdded={setLineItemsWithJustAdded} />
      </RisingCard>
    </Container>
  )
}
