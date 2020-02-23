import { makeStyles, Theme, withStyles } from '@material-ui/core'
import React, { useContext } from 'react'
import { RealtyContext } from '../context/RealtyContext'
import { AuthContext } from '../context/AuthContext'
import { IntegrationContext } from '../context/IntegrationContext'
import { Router } from '@reach/router'
import SignInOrUpForm from './SignInOrUpForm'
import { LoadingScreen } from './LoadingScreen'
import { CreateInvoice } from './invoices/CreateInvoice'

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
}> = props => {
  const authState = useContext(AuthContext)
  const realtyState = useContext(RealtyContext)
  const integrationState = useContext(IntegrationContext)
  const { realtyId } = props
  const classes = useStyles()
  if (authState.userStatus === 'anonymous') {
    return (
      <Router basepath={'app'}>
        <SignInOrUpForm default redirect={'./'} />
      </Router>
    )
  }
  return (
    <div className={classes.containerDiv}>
      <LoadingScreen />
      {realtyState.loaded && integrationState.loaded && (
        <Router>
          <CreateInvoice realtyId={realtyId} key={'create'} path={'/create'} default />
        </Router>
      )}
    </div>
  )
}

export const Invoices = withStyles(styles)(InvoicesRaw)
