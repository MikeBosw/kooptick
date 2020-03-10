import {
  Avatar,
  Container,
  Dialog,
  DialogTitle,
  Fab,
  Grid,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  makeStyles,
  Theme,
  Typography
} from '@material-ui/core'
import AddIcon from '@material-ui/icons/Add'
import HomeIcon from '@material-ui/icons/Home'
import PeopleAltIcon from '@material-ui/icons/PeopleAlt'
import React, { useContext, useState } from 'react'
import { RisingCard } from '../RisingCard'
import { Realty } from '../../services/realtor'
import { AccountingContext } from '../../context/AccountingContext'
import {
  filterInvoicesByClient,
  filterInvoicesByRealty,
  Invoice,
  toNormalClient
} from '../../services/accountant'
import { Link } from 'gatsby'
import { navigate } from '@reach/router'
import { BasicColumn, BasicTable } from '../BasicTable'
import { useWindowDimensions } from '../../lib/browser'
import { fullNameOf, InvoiceClient } from '../../entity/accounting/InvoiceClient'
import { RealtyContext } from '../../context/RealtyContext'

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

const ChooseCreationMethod: React.FunctionComponent<{
  isOpen: boolean
  close: () => void
}> = ({ isOpen, close }) => {
  return (
    <Dialog open={isOpen} onBackdropClick={close}>
      <DialogTitle>Choose the property or the client?</DialogTitle>
      <List>
        <ListItem
          button
          onClick={async () => navigate('/app/client', { state: { creatingAnInvoice: true } })}
        >
          <ListItemAvatar>
            <Avatar>
              <PeopleAltIcon />
            </Avatar>
          </ListItemAvatar>
          <ListItemText primary="Choose the client" />
        </ListItem>
        <ListItem button onClick={async () => navigate('invoice/create')}>
          <ListItemAvatar>
            <Avatar>
              <HomeIcon />
            </Avatar>
          </ListItemAvatar>
          <ListItemText primary="Choose the property" />
        </ListItem>
      </List>
    </Dialog>
  )
}

export const ListInvoices: React.FunctionComponent<{
  default?: boolean
  path?: string
  realty?: Realty
  client?: InvoiceClient
  embedded?: boolean
}> = ({ realty, client, embedded }) => {
  if (!!realty && !!client) {
    throw new Error('either realty or client may be specified, but not both')
  }
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const { invoices, invoicesLoaded, invoiceClients, invoiceClientsLoaded } = useContext(
    AccountingContext
  )
  const { realties, realtiesLoaded } = useContext(RealtyContext)
  const [showDialog, setShowDialog] = useState(false)
  if (!invoicesLoaded || !invoiceClientsLoaded || !realtiesLoaded) {
    return (
      <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.invoiceListContainer}>
        <RisingCard className={classes.invoiceListContent}>
          <Typography variant={'h6'}>Loading invoice details...</Typography>
        </RisingCard>
      </Container>
    )
  }
  const realtiesWithoutClients = realties.filter(r => !r.client)
  const invoicesToList = realty
    ? filterInvoicesByRealty(invoices, realty)
    : client
    ? filterInvoicesByClient(invoices, client)
    : invoices

  type InvoiceRow = { id: string; name: string; dates: string; client: string; invoice: Invoice }

  const toInvoiceNameLink: (invoice: InvoiceRow) => JSX.Element = (invoice: InvoiceRow) => {
    return <Link to={'/app/invoice/detail/' + invoice.id}>{invoice.name}</Link>
  }

  const toClientViewLink: (invoice: InvoiceRow) => JSX.Element = (invoice: InvoiceRow) => {
    const client = toNormalClient(invoice.invoice.client)
    return <Link to={'/app/client/detail/' + client.id}>{fullNameOf(client)}</Link>
  }

  const rowsWithoutProperty: BasicColumn<InvoiceRow>[] = [
    { field: 'name', label: 'Invoice', render: toInvoiceNameLink },
    { field: 'dates', label: 'Dates' },
    { field: 'client', label: 'Client', render: toClientViewLink }
  ]
  return (
    <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.invoiceListContainer}>
      <RisingCard className={classes.invoiceListContent}>
        <Grid
          className={classes.headerContainer}
          container
          direction={'row'}
          justify={'space-between'}
          alignItems={'center'}
        >
          <Grid item>
            <Grid container direction={'column'} justify={'center'} alignItems={'flex-start'}>
              <Typography variant={embedded ? 'h5' : 'h4'}>{'Invoices'}</Typography>
              <Typography variant={embedded ? 'body2' : 'h6'}>
                for {realty ? realty.address : client ? fullNameOf(client) : 'all clients'}
              </Typography>
            </Grid>
          </Grid>
          <Grid item>
            <Fab
              size={'small'}
              color="primary"
              className={classes.addButton}
              onClick={async () => {
                if (client) {
                  await navigate(`/app/client/detail/${client.id}/invoice/create`)
                } else if (realty) {
                  await navigate('create')
                } else {
                  if (invoiceClients.length === 0) {
                    await navigate('invoice/create')
                  } else if (realtiesWithoutClients.length === 0) {
                    await navigate('/app/client', { state: { creatingAnInvoice: true } })
                  } else {
                    // make them choose
                    setShowDialog(true)
                  }
                }
              }}
            >
              <AddIcon />
            </Fab>
          </Grid>
        </Grid>

        <ChooseCreationMethod isOpen={showDialog} close={() => setShowDialog(false)} />

        {(!invoicesToList.length || undefined) && (
          <Typography>You have not created any invoices yet.</Typography>
        )}

        {(invoicesToList.length || undefined) && (
          <BasicTable<InvoiceRow>
            dense={size === 'sm'}
            columns={rowsWithoutProperty}
            rows={invoicesToList.map(invoice => {
              const { id, name } = invoice
              const client = `${invoice.client.first_name} ${invoice.client.last_name}`
              const dates = !invoice.bookings.length
                ? 'N/A'
                : invoice.bookings
                    .map(b => b.bookings_booking.start_at)
                    .sort()[0]
                    .substring(0, '2020-01-01'.length)
                    .replace(/-/g, '/') +
                  ' to ' +
                  invoice.bookings
                    .map(b => b.bookings_booking.end_at)
                    .sort()
                    .reverse()[0]
                    .substring(0, '2020-01-01'.length)
                    .replace(/-/g, '/')
              return { id, name, client, dates, invoice }
            })}
          />
        )}
      </RisingCard>
    </Container>
  )
}
