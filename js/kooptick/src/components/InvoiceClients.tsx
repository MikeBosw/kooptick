import { makeStyles, Theme } from '@material-ui/core'
import React, { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { navigate, Router } from '@reach/router'
import { LoadingScreen } from './LoadingScreen'
import { AccountingContext } from '../context/AccountingContext'
import { ListClients } from './clients/ListClients'
import { CreateInvoiceClient } from './clients/CreateInvoiceClient'
import { EditAndViewClient } from './clients/EditAndViewClient'
import { CreateInvoice } from './invoices/CreateInvoice'

const styles = (theme: Theme) => ({
  containerDiv: {
    minWidth: theme.spacing()
  }
})

const useStyles = makeStyles(styles)

export const InvoiceClients: React.FunctionComponent<{
  default?: boolean
  path?: string
}> = () => {
  const classes = useStyles()
  const authState = useContext(AuthContext)
  const { invoiceClients, invoiceClientsLoaded } = useContext(AccountingContext)

  if (authState.userStatus !== 'authenticated') {
    return <span />
  }
  const clientToViewAndEdit = invoiceClients.length === 1 ? invoiceClients[0] : undefined
  const defaultIsCreate = invoiceClients.length === 0
  const defaultIsList = !defaultIsCreate
  if (!defaultIsCreate && !defaultIsList) {
    navigate('/app').then()
  }
  const loaded = invoiceClientsLoaded

  return (
    <div className={classes.containerDiv}>
      <LoadingScreen loading={!loaded} title={'Loading client details...'} />
      {loaded && (
        <Router>
          <CreateInvoiceClient key={'create'} path={'/create'} default={defaultIsCreate} />
          <ListClients key={'list'} path={'/all'} default={defaultIsList} />
          <EditAndViewClient
            key={'editAndView'}
            path={'/detail/:clientId'}
            nonPathClientId={clientToViewAndEdit?.id}
          />
          <CreateInvoice key={'create-invoice'} path={'/detail/:clientId/invoice/create'} />
        </Router>
      )}
    </div>
  )
}
