import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React, { useContext } from 'react'
import { RealtyContext } from '../context/RealtyContext'
import { AuthContext } from '../context/AuthContext'
import { IntegrationContext } from '../context/IntegrationContext'
import { navigate, Router } from '@reach/router'
import { LoadingScreen } from './LoadingScreen'
import { CreateInvoice } from './invoices/CreateInvoice'
import { AccountingContext } from '../context/AccountingContext'
import { ListInvoices } from './invoices/ListInvoices'
import { EditAndViewInvoice } from './invoices/EditAndViewInvoice'
import { filterInvoicesByRealty } from '../services/accountant'
import { RisingCard } from './RisingCard'

const styles = (theme: Theme) => ({
  containerDiv: {
    minWidth: theme.spacing()
  },
  notFoundContent: {
    padding: theme.spacing(2.5)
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
  const { realties, realtiesLoaded } = useContext(RealtyContext)
  const { integrationsLoaded } = useContext(IntegrationContext)
  const { invoices, invoicesLoaded } = useContext(AccountingContext)

  if (authState.userStatus !== 'authenticated') {
    return <span />
  }
  const realty = realties.find(r => r.id === realtyId)
  if (realtyId && !realty) {
    return (
      <div className={classes.containerDiv}>
        <Container maxWidth={'sm'}>
          <RisingCard className={classes.notFoundContent}>
            <Grid container direction={'row'} justify={'center'} alignItems={'center'}>
              <Grid item>
                <Typography variant={'h6'}>There is no such property.</Typography>
              </Grid>
            </Grid>
          </RisingCard>
        </Container>
      </div>
    )
  }
  const invoicesForRealty = !realty ? [] : filterInvoicesByRealty(invoices, realty)
  const invoiceToViewAndEdit = invoicesForRealty.length === 1 ? invoicesForRealty[0] : undefined
  const defaultIsCreate = !!realty && invoicesForRealty.length === 0
  const defaultIsList = !defaultIsCreate
  if (!defaultIsCreate && !defaultIsList) {
    navigate('/app').then()
  }
  const loaded = realtiesLoaded && integrationsLoaded && invoicesLoaded

  return (
    <div className={classes.containerDiv}>
      <LoadingScreen loading={!loaded} title={'Loading invoice details...'} />
      {loaded && (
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
            path={'/detail/:invoiceId'}
            nonPathInvoiceId={invoiceToViewAndEdit?.id}
          />
        </Router>
      )}
    </div>
  )
}

export const Invoices = withStyles(styles)(InvoicesRaw)
