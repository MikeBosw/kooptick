import { Container, Fab, Grid, makeStyles, Theme, Typography } from '@material-ui/core'
import AddIcon from '@material-ui/icons/Add'
import React, { useContext } from 'react'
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
  const { invoices, invoicesLoaded } = useContext(AccountingContext)
  if (!invoicesLoaded) {
    return (
      <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.invoiceListContainer}>
        <RisingCard className={classes.invoiceListContent}>
          <Typography variant={'h6'}>Loading invoice details...</Typography>
        </RisingCard>
      </Container>
    )
  }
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

  const toRealtyLinks: (invoice: InvoiceRow) => JSX.Element = ({ invoice }: InvoiceRow) => {
    const realtyIds = new Set(invoice.bookings.map(b => b.bookings_booking.realty_id))
    const realties = invoice.client.invoices_invoiceclient_realties
      .filter(r => {
        return realtyIds.has(r.realties_realty.id)
      })
      .map(r => r.realties_realty)
    return (
      <span>
        {realties.map(realty => (
          <div key={`${invoice.id}-${realty.id}`}>
            <Link to={'/app/realty/' + realty.id + '/invoice/'}>{realty.address}</Link>
          </div>
        ))}
      </span>
    )
  }

  const rowsWithoutProperty: BasicColumn<InvoiceRow>[] = [
    { field: 'name', label: 'Invoice', render: toInvoiceNameLink },
    { field: 'dates', label: 'Dates' },
    { field: 'client', label: 'Client', render: toClientViewLink }
  ]
  const rowsWithProperty: BasicColumn<InvoiceRow>[] = [
    { field: 'name', label: 'Invoice', render: toInvoiceNameLink },
    { field: 'invoice', label: 'Property', render: toRealtyLinks },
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
                for {realty ? realty.address : client ? fullNameOf(client) : 'all properties'}
              </Typography>
            </Grid>
          </Grid>
          {!embedded && (
            <Grid item>
              <Fab
                size={'small'}
                color="primary"
                className={classes.addButton}
                onClick={async () => {
                  if (!realty) {
                    await navigate('invoice/create')
                  } else {
                    await navigate('create')
                  }
                }}
              >
                <AddIcon />
              </Fab>
            </Grid>
          )}
        </Grid>

        {(!invoices.length || undefined) && (
          <Typography>You have not created any invoices yet.</Typography>
        )}

        {(invoices.length || undefined) && (
          <BasicTable<InvoiceRow>
            dense={size === 'sm'}
            columns={realty || client ? rowsWithoutProperty : rowsWithProperty}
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
