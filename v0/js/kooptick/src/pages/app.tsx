import React, { useContext } from 'react'
import { Layout } from '../components/Layout'
import { Router, useLocation } from '@reach/router'
import SignInOrUpForm from '../components/SignInOrUpForm'
import { SignOut } from '../components/SignOut'
import { Invoices } from '../components/Invoices'
import { AuthContext } from '../context/AuthContext'
import { RealtyContext } from '../context/RealtyContext'
import { IntegrationContext } from '../context/IntegrationContext'
import { LoadingScreen } from '../components/LoadingScreen'
import { ListRealties } from '../components/realties/ListRealties'
import { InvoiceClients } from '../components/InvoiceClients'
import { isUserBrandNew } from '../lib/onboarding'
import { Onboarding } from '../components/Onboarding'

const MainComponent = () => {
  const authState = useContext(AuthContext)
  const realtyState = useContext(RealtyContext)
  const integrationState = useContext(IntegrationContext)
  const location = useLocation()
  if (authState.userStatus === 'anonymous') {
    return (
      <Router basepath={'app'}>
        <SignInOrUpForm default redirect={'./'} />
      </Router>
    )
  }
  const loaded = realtyState.realtiesLoaded && integrationState.integrationsLoaded
  const brandNewUser = isUserBrandNew(integrationState, realtyState)
  const realtyWithClientExists = loaded && realtyState.realties.some(r => !!r.client)
  const defaultToOnboarding = brandNewUser
  const pathConflictsWithInvoicesRouting = location.pathname.startsWith('/app/invoice/')
  const defaultToInvoices =
    !brandNewUser && realtyWithClientExists && !pathConflictsWithInvoicesRouting
  const defaultToRealties = !brandNewUser && !realtyWithClientExists
  return (
    <div>
      <LoadingScreen loading={!loaded} title={'Signing you in...'} />
      {loaded && (
        <Router basepath={'app'}>
          <Onboarding key={'onboarding'} path={'onboarding'} default={defaultToOnboarding} />
          <Invoices key={'invoicesForRealty'} path={'realty/:realtyId/invoice/*'} />
          <Invoices key={'invoices'} path={'invoice/*'} default={defaultToInvoices} />
          <ListRealties key={'realties'} path={'realty'} default={defaultToRealties} />
          <InvoiceClients key={'clients'} path={'client/*'} />
          <SignOut key={'signout'} redirect={'/'} path={'signout'} />
        </Router>
      )}
    </div>
  )
}

const AppPage = () => {
  return (
    <Layout>
      <div>
        <MainComponent />
      </div>
    </Layout>
  )
}

export default AppPage
