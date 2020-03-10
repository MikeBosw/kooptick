import { Container, Fab, Grid, makeStyles, Theme, Typography } from '@material-ui/core'
import AddIcon from '@material-ui/icons/Add'
import React, { useContext } from 'react'
import { RisingCard } from '../RisingCard'
import { AccountingContext } from '../../context/AccountingContext'
import { Link } from 'gatsby'
import { navigate } from '@reach/router'
import { BasicColumn, BasicTable } from '../BasicTable'
import { useWindowDimensions } from '../../lib/browser'
import Tooltip from '@material-ui/core/Tooltip'
import AssignmentIcon from '@material-ui/icons/Assignment'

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

export const ListClients: React.FunctionComponent<{
  default?: boolean
  path?: string
  location?: { state?: { creatingAnInvoice?: boolean } }
}> = ({ location }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const { invoiceClients: clients, invoiceClientsLoaded } = useContext(AccountingContext)
  if (!invoiceClientsLoaded) {
    return (
      <Container maxWidth="sm" className={classes.clientListContainer}>
        <RisingCard className={classes.clientListContent}>Loading client details...</RisingCard>
      </Container>
    )
  }

  const creatingAnInvoice = !!location?.state?.creatingAnInvoice
  type ClientRow = { id: string; name: string; address: string; phoneNumber: string; email: string }
  const toClientNameLink: (client: ClientRow) => JSX.Element = (client: ClientRow) => {
    if (creatingAnInvoice) {
      return <span>{client.name}</span>
    }
    return <Link to={'/app/client/detail/' + client.id}>{client.name}</Link>
  }
  const toInvoiceLink: (client: ClientRow) => JSX.Element = client => {
    return (
      <Tooltip title="Create Invoice">
        <Link to={`/app/client/detail/${client.id}/invoice/create`}>
          <AssignmentIcon />
        </Link>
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
  columns.push({ field: 'id', label: '', render: toInvoiceLink, disableSorting: true })

  return (
    <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.clientListContainer}>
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
