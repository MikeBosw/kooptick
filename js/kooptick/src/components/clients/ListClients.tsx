import {
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Fab,
  Grid,
  IconButton,
  makeStyles,
  Theme,
  Typography
} from '@material-ui/core'
import AddIcon from '@material-ui/icons/Add'
import React, { useContext, useState } from 'react'
import { RisingCard } from '../RisingCard'
import { AccountingContext } from '../../context/AccountingContext'
import { Link } from 'gatsby'
import { navigate } from '@reach/router'
import { BasicColumn, BasicTable } from '../BasicTable'
import { useWindowDimensions } from '../../lib/browser'
import Tooltip from '@material-ui/core/Tooltip'
import AssignmentIcon from '@material-ui/icons/Assignment'
import DeleteIcon from '@material-ui/icons/Delete'

const styles = (theme: Theme) => ({
  clientListContainer: {},
  clientListContent: {
    padding: theme.spacing() * 2.5
  },
  headerContainer: {
    marginBottom: theme.spacing() * 2
  },
  addButton: {}
})

const useStyles = makeStyles(styles)

type ClientRow = { id: string; name: string; address: string; phoneNumber: string; email: string }

const ConfirmClientDeletion: React.FunctionComponent<{
  client?: ClientRow
  close: () => void
}> = ({ client, close }) => {
  type DeletionStatus = 'pending' | 'deleted' | 'error'
  const [deletionStatus, setDeletionStatus] = useState<DeletionStatus | undefined>()
  const { invoices, invoicesLoaded } = useContext(AccountingContext)
  if (!invoicesLoaded || !client) {
    return <span />
  }
  const deleteClient = () => {
    setDeletionStatus('pending')
    console.log('pretending to delete client', client)
  }
  const invoicesOwned = invoices.filter(i => client && i.client.id === client.id)
  return (
    <Dialog open={!!client} onBackdropClick={deletionStatus ? undefined : close}>
      <DialogTitle>Delete Client</DialogTitle>
      <DialogContent>
        <DialogContentText>
          You are about to permanently delete {client?.name}
          {!invoicesOwned.length
            ? '. This client has no ' + 'invoices.'
            : ` and their ${invoicesOwned.length} invoices.`}
        </DialogContentText>
        <DialogContentText>Continue?</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={close} disabled={!!deletionStatus}>
          Cancel
        </Button>
        <Button
          onClick={() => {
            deleteClient()
          }}
          disabled={!!deletionStatus}
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export const ListClients: React.FunctionComponent<{
  default?: boolean
  path?: string
  location?: { state?: { creatingAnInvoice?: boolean } }
}> = ({ location }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const [clientToDelete, setClientToDelete] = useState<ClientRow | undefined>()
  const { invoiceClients: clients, invoiceClientsLoaded } = useContext(AccountingContext)

  if (!invoiceClientsLoaded) {
    return (
      <Container maxWidth="sm" className={classes.clientListContainer}>
        <RisingCard className={classes.clientListContent}>Loading client details...</RisingCard>
      </Container>
    )
  }

  const creatingAnInvoice = !!location?.state?.creatingAnInvoice
  const toClientNameLink: (client: ClientRow) => JSX.Element = (client: ClientRow) => {
    if (creatingAnInvoice) {
      return <span>{client.name}</span>
    }
    return <Link to={'/app/client/detail/' + client.id}>{client.name}</Link>
  }
  const toInvoiceLink: (client: ClientRow) => JSX.Element = client => {
    return (
      <Tooltip title="Create Invoice">
        <IconButton
          onClick={() => {
            navigate(`/app/client/detail/${client.id}/invoice/create`).then()
          }}
        >
          <AssignmentIcon />
        </IconButton>
      </Tooltip>
    )
  }
  const toDeleteIcon: (client: ClientRow) => JSX.Element = client => {
    return (
      <Tooltip title={'Delete'}>
        <IconButton
          onClick={() => {
            setClientToDelete(client)
          }}
        >
          <DeleteIcon />
        </IconButton>
      </Tooltip>
    )
  }
  const columns: BasicColumn<ClientRow>[] = [
    { field: 'name', label: 'Name', render: toClientNameLink },
    { field: 'email', label: 'Email' },
    { field: 'phoneNumber', label: 'Phone', hidden: size === 'sm' }
  ]
  if (size !== 'sm') {
    columns.push({ field: 'address', label: 'Address' })
  }
  columns.push({
    key: 'invoices',
    label: '',
    render: toInvoiceLink,
    disableSorting: true,
    disablePadding: true
  })
  columns.push({
    key: 'delete',
    label: '',
    render: toDeleteIcon,
    disableSorting: true,
    disablePadding: true
  })
  // the client deletion happens out of band; check whether it's already happened
  const clientToDrop = clients.some(c => c.id === clientToDelete?.id) ? clientToDelete : undefined

  return (
    <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.clientListContainer}>
      <ConfirmClientDeletion
        close={() => {
          setClientToDelete(undefined)
        }}
        client={clientToDrop}
      />
      <RisingCard className={classes.clientListContent}>
        <Grid
          className={classes.headerContainer}
          container
          direction={'row'}
          justify={'space-between'}
          alignItems={'center'}
        >
          <Grid item>
            <Grid container direction={'column'} justify={'center'} alignItems={'flex-start'}>
              {!creatingAnInvoice && <Typography variant={'h4'}>Clients</Typography>}
              {creatingAnInvoice && <Typography variant={'h4'}>New Invoice</Typography>}
              {creatingAnInvoice && <Typography variant={'h6'}>Select a client.</Typography>}
            </Grid>
          </Grid>
          {!creatingAnInvoice && (
            <Grid item>
              <Fab
                size={'small'}
                color="primary"
                className={classes.addButton}
                onClick={async () => {
                  await navigate('client/create')
                }}
              >
                <AddIcon />
              </Fab>
            </Grid>
          )}
        </Grid>

        {(!clients.length || undefined) && (
          <Typography>You have not created any clients yet.</Typography>
        )}

        {(clients.length || undefined) && (
          <BasicTable<ClientRow>
            dense={size === 'sm'}
            columns={columns}
            rows={clients.map(invoice => {
              const {
                id,
                first_name: firstName,
                last_name: lastName,
                email,
                phone_number: phoneNumber,
                address
              } = invoice
              const name = `${firstName} ${lastName}`
              return { id, name, email, phoneNumber, address }
            })}
          />
        )}
      </RisingCard>
    </Container>
  )
}
