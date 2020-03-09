import {
  Container,
  Grid,
  makeStyles,
  TextField,
  Theme,
  Typography,
  withStyles
} from '@material-ui/core'
import Autocomplete from '@material-ui/lab/Autocomplete'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { RisingCard } from '../RisingCard'
import { Realty } from '../../services/realtor'
import ArrowForwardIcon from '@material-ui/icons/ArrowForward'
import { Link } from 'gatsby'
import { BasicColumn, BasicTable } from '../BasicTable'
import { useWindowDimensions } from '../../lib/browser'
import { RealtyContext } from '../../context/RealtyContext'
import Tooltip from '@material-ui/core/Tooltip'
import { AccountingContext } from '../../context/AccountingContext'
import { Invoice, toNormalClient } from '../../services/accountant'
import { fullNameOf, InvoiceClient } from '../../entity/accounting/InvoiceClient'
import { ServicesContext } from '../../context/ServiceContext'

const styles = (theme: Theme) => ({
  realtiesListContainer: {},
  realtiesListContent: {
    padding: theme.spacing() * 2.5
  },
  headerContainer: {
    marginBottom: theme.spacing() * 2
  },
  addButton: {},
  modifiableClientCell: {
    width: theme.spacing(27)
  },
  modifiableClientCellInput: {}
})

const useStyles = makeStyles(styles)

const EditableClientField: React.FunctionComponent<{
  realty: Realty
  clients: InvoiceClient[]
  realties: Realty[]
}> = ({ realty, clients, realties: realtyObjects }) => {
  const classes = useStyles()
  const [selectedClient, setSelectedClient] = useState(
    clients.find(c => c.id === realty.client?.id) || null
  )
  const [isSavePending, setSavePending] = useState(false)
  const { accountant } = useContext(ServicesContext)
  const inputRef = useRef()
  useEffect(() => {
    const current: any = inputRef.current
    if (!current) {
      return
    }
    // I couldn't get it to work any clean way, clearly
    // equivalent to theme.typography.body2.fontSize
    current.style = 'font-size: 0.875rem;'
  })

  return (
    <Autocomplete<InvoiceClient>
      size={'small'}
      options={clients}
      disabled={isSavePending}
      getOptionLabel={fullNameOf}
      renderInput={params => {
        return (
          <TextField
            size={'small'}
            inputRef={inputRef}
            inputProps={{ style: { fontSize: '0.875rem' } }}
            {...params}
          />
        )
      }}
      value={selectedClient}
      onChange={async (_: any, newClient: InvoiceClient | null) => {
        const oldClient = selectedClient
        if (newClient === oldClient) {
          return
        }
        const realtiesForOldClient = realtyObjects.filter(r => {
          return oldClient?.id === r.client?.id && r.id !== realty.id
        })
        const realtiesForNewClient = realtyObjects.filter(r => {
          return newClient?.id === r.client?.id || r.id === realty.id
        })
        setSelectedClient(newClient)
        setSavePending(true)
        if (oldClient) {
          const ret = await accountant.updateInvoiceClient(oldClient, realtiesForOldClient)
          ret.ifFailure(error => console.log('failed to update realties for', oldClient, error))
          if (ret.isFailure()) {
            setSelectedClient(oldClient)
            setSavePending(false)
            return
          }
        }
        if (newClient) {
          const ret = await accountant.updateInvoiceClient(newClient, realtiesForNewClient)
          ret.ifFailure(error => console.log('failed to update realties for', newClient, error))
          if (ret.isFailure()) {
            setSelectedClient(oldClient)
            setSavePending(false)
            return
          }
        }
        setSavePending(false)
      }}
      className={classes.modifiableClientCell}
    />
  )
}

const realtyHasInvoice = (realty: Realty, invoices: ReadonlyArray<Invoice>) =>
  realty.client &&
  invoices
    .map(
      invoice =>
        invoice.client.id === realty.client?.id &&
        invoice.bookings.some(booking => booking.bookings_booking.realty_id === realty.id)
    )
    .some(includesBookingForThisRealty => includesBookingForThisRealty)

const ListRealtiesRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  create?: boolean
  title?: string
  subtitle?: string
}> = ({ create, title, subtitle }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const { realties, realtiesLoaded } = useContext(RealtyContext)
  const { invoiceClients, invoiceClientsLoaded, invoices, invoicesLoaded } = useContext(
    AccountingContext
  )

  if (!realtiesLoaded || !invoiceClientsLoaded || !invoicesLoaded) {
    return (
      <Container maxWidth="sm" className={classes.realtiesListContainer}>
        <RisingCard className={classes.realtiesListContent}>Loading invoice details...</RisingCard>
      </Container>
    )
  }

  type RealtyRow = {
    id: string
    name: string
    client: string
    address: string
    realty: Realty
  }
  const toInvoiceViewLink: (realty: RealtyRow) => JSX.Element = (realty: RealtyRow) => {
    return (
      <Tooltip title={create ? 'Create Invoice' : 'Invoices'}>
        <Link to={`/app/realty/${realty.id}/invoice/${create ? 'create/' : ''}`}>
          <ArrowForwardIcon />
        </Link>
      </Tooltip>
    )
  }
  const clients = invoiceClients.map(toNormalClient)
  const realtiesMutable = [...realties]
  const invoiceExistenceByRealtyId = new Map(
    realties.map(realty => [realty.id, realtyHasInvoice(realty, invoices)])
  )

  const toClientEdit: (realty: RealtyRow) => JSX.Element = ({ realty }) => {
    if (invoiceExistenceByRealtyId.get(realty.id) && realty.client) {
      return <span>{fullNameOf(realty.client)}</span>
    }

    return (
      <Grid container direction={'column'} alignItems={'center'} justify={'center'}>
        <Grid item>
          <Grid container direction={'row'} alignContent={'center'} alignItems={'center'}>
            <EditableClientField realty={realty} clients={clients} realties={realtiesMutable} />
          </Grid>
        </Grid>
      </Grid>
    )
  }

  const rowsWithoutClient: BasicColumn<RealtyRow>[] = [
    { field: 'address', label: 'Address' },
    { field: 'name', label: 'Name' },
    { field: 'realty', label: '', render: toInvoiceViewLink, disableSorting: true }
  ]
  const rowsWithClient: BasicColumn<RealtyRow>[] = [
    { field: 'address', label: 'Address' },
    { field: 'name', label: 'Name' },
    { field: 'client', label: 'Client', render: toClientEdit, key: 'edit-client' },
    { field: 'realty', label: '', render: toInvoiceViewLink, disableSorting: true }
  ]
  return (
    <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.realtiesListContainer}>
      <RisingCard className={classes.realtiesListContent}>
        <Grid
          className={classes.headerContainer}
          container
          direction={'row'}
          justify={'space-between'}
          alignItems={'center'}
        >
          <Grid item>
            <Grid container direction={'column'} justify={'center'} alignItems={'flex-start'}>
              <Typography variant={'h4'}>{title || 'Properties'}</Typography>
              {subtitle && <Typography variant={'h6'}>{subtitle}</Typography>}
            </Grid>
          </Grid>
        </Grid>

        <BasicTable<RealtyRow>
          dense={size === 'sm'}
          columnToSortBy={'address'}
          columns={
            size === 'sm' || !realties.find(r => !!r.client) ? rowsWithoutClient : rowsWithClient
          }
          rows={realties.map(realty => {
            const { id, name, address } = realty
            const client = realty.client
              ? `${realty.client.firstName} ${realty.client.lastName}`
              : ''
            return { id, name, client, address, realty }
          })}
        />
      </RisingCard>
    </Container>
  )
}

export const ListRealties = withStyles(styles)(ListRealtiesRaw)
