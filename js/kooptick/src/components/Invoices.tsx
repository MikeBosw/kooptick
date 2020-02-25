import { makeStyles, Theme, withStyles } from '@material-ui/core'
import React, { useContext } from 'react'
import { RealtyContext } from '../context/RealtyContext'
import { AuthContext } from '../context/AuthContext'
import { IntegrationContext } from '../context/IntegrationContext'
import { Router, navigate } from '@reach/router'
import SignInOrUpForm from './SignInOrUpForm'
import { LoadingScreen } from './LoadingScreen'
import { CreateInvoice } from './invoices/CreateInvoice'
import { AccountingContext } from '../context/AccountingContext'
import { ListInvoices } from './invoices/ListInvoices'
import { EditAndViewInvoice } from './invoices/EditAndViewInvoice'
import { filterInvoicesByRealty } from '../services/accountant'

const styles = (theme: Theme) => ({
  containerDiv: {
    minWidth: theme.spacing()
  }
})

const useStyles = makeStyles(styles)

const InvoicesRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  realtyId?: string
}> = ({ realtyId }) => {
  const classes = useStyles()
  const authState = useContext(AuthContext)
  const { realties, loaded: realtiesLoaded } = useContext(RealtyContext)
  const { loaded: integrationsLoaded } = useContext(IntegrationContext)
  const { invoices, invoicesLoaded } = useContext(AccountingContext)

  if (authState.userStatus === 'anonymous') {
    return (
      <Router basepath={'app'}>
        <SignInOrUpForm default redirect={'./'} />
      </Router>
    )
  }
  const realty = realties.find(r => r.id === realtyId)
  if (realtyId && !realty) {
    return <div className={classes.containerDiv}>There is no such property.</div>
  }
  const invoicesForRealty = !realty ? [] : filterInvoicesByRealty(invoices, realty)
  const invoiceToViewAndEdit = invoicesForRealty.length === 1 ? invoicesForRealty[0] : undefined
  const defaultIsCreate = !!realty && invoicesForRealty.length === 0
  const defaultIsViewAndEdit = !!realty && invoicesForRealty.length === 1
  const defaultIsList = !!realty && invoicesForRealty.length > 1

  if (!defaultIsCreate && !defaultIsViewAndEdit && !defaultIsList) {
    navigate('/app').then()
  }

  console.log(
    'defaultIsCreate:',
    defaultIsCreate,
    'defaultIsViewAndEdit:',
    defaultIsViewAndEdit,
    'defaultIsList:',
    defaultIsList
  )

  return (
    <div className={classes.containerDiv}>
      <LoadingScreen loading={!invoicesLoaded} title={'Loading invoice details...'} />
      {realtiesLoaded && integrationsLoaded && (
        <Router>
          <CreateInvoice
            key={'create'}
            path={'/create'}
            default={defaultIsCreate}
            realtyId={realtyId}
          />
          <ListInvoices key={'list'} path={'/all'} default={defaultIsList} realty={realty} />
          <EditAndViewInvoice
            key={'editAndView'}
            path={'/:invoiceId'}
            default={defaultIsViewAndEdit}
            nonPathInvoiceId={invoiceToViewAndEdit?.id}
          />
        </Router>
      )}
    </div>
  )
}

export const Invoices = withStyles(styles)(InvoicesRaw)
