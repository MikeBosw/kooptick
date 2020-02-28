import React from 'react'
import 'normalize.css'
import 'prismjs/themes/prism-okaidia.css'
import './font_title.css'
import './font_primary.css'
import './global.css'
import { Services } from './src/services/services'
import { ServicesProvider } from './src/context/ServiceContext'
import { Auth } from './src/services/auth'
import { Streem } from './src/services/streem'
import { Hoom } from './src/services/hoom'
import { Spaghetti } from './src/spaghetti/Spaghetti'
import { SpaghettiProvider } from './src/context/SpaghettiContext'
import { Realtor } from './src/services/realtor'
import { RealtyProvider } from './src/context/RealtyContext'
import { AuthProvider } from './src/context/AuthContext'
import withTheme from '@material-ui/core/styles/withTheme'
import { TheemProvider } from './src/context/TheemContext'
import { Fick } from './src/services/fick'
import { Integrator } from './src/services/integrator'
import { IntegrationProvider } from './src/context/IntegrationContext'
import { ApolloProvider } from '@apollo/react-hooks'
import { Accountant } from './src/services/accountant'
import { AccountingProvider } from './src/context/AccountingContext'

class WrapperRaw extends React.Component {
  constructor(props, context) {
    super(props, context)
    this.onSpaghettiChange = this.onSpaghettiChange.bind(this)
    const spaghetti = new Spaghetti(this.onSpaghettiChange)

    const hoom = new Hoom()

    const fick = new Fick()

    const realtor = new Realtor(
      hoom,
      realties => {
        spaghetti.setRealties(realties)
      },
      bookings => {
        spaghetti.setBookings(bookings)
      }
    )

    const accountant = new Accountant(
      hoom,
      invoices => {
        spaghetti.setInvoices(invoices)
      },
      invoiceClients => {
        spaghetti.setInvoiceClients(invoiceClients)
      }
    )

    const integrator = new Integrator(fick, integrations => {
      spaghetti.setIntegrations(integrations)
    })

    const subscribers = [integrator]
    for (const subscriber of realtor.getSubscribers()) {
      subscribers.push(subscriber)
    }
    for (const subscriber of accountant.getSubscribers()) {
      subscribers.push(subscriber)
    }

    const streem = new Streem(subscribers)

    const onAuth = (authState, accessToken) => {
      spaghetti.onAuth(authState)
      if (authState.userStatus !== 'authenticated') {
        return
      }
      streem.onAuth(accessToken, authState.userInfo.id)
      hoom.onAuth(accessToken)
      fick.onAuth(accessToken)
    }

    const onAuthRefresh = accessToken => {
      streem.onAuthRefresh(accessToken)
      hoom.onAuthRefresh(accessToken)
      fick.onAuthRefresh(accessToken)
    }

    const onSignOut = () => {
      spaghetti.onSignOut()
      streem.onSignOut()
      hoom.onSignOut()
      fick.onSignOut()
    }

    const auth = new Auth(hoom, onAuth, onAuthRefresh, onSignOut)

    const services = new Services(auth, realtor, integrator, accountant, streem)

    this.state = { spaghetti, services }
  }

  componentDidMount() {
    this.state.services.init()
  }

  onSpaghettiChange(spaghetti) {
    this.setState({ spaghetti: spaghetti })
  }

  render() {
    const { spaghetti, services } = this.state
    const { theme } = this.props
    return (
      <TheemProvider value={theme}>
        <SpaghettiProvider value={spaghetti}>
          <AuthProvider value={spaghetti.getAuth()}>
            <RealtyProvider value={spaghetti.getRealty()}>
              <IntegrationProvider value={spaghetti.getIntegrations()}>
                <AccountingProvider value={spaghetti.getAccounting()}>
                  <ServicesProvider value={services}>
                    {services.streem.client ? (
                      <ApolloProvider client={services.streem.client}>
                        {this.props.children}
                      </ApolloProvider>
                    ) : (
                      <span>{this.props.children}</span>
                    )}
                  </ServicesProvider>
                </AccountingProvider>
              </IntegrationProvider>
            </RealtyProvider>
          </AuthProvider>
        </SpaghettiProvider>
      </TheemProvider>
    )
  }
}

const Wrapper = withTheme(WrapperRaw)

export const wrapRootElement = ({ element }) => <Wrapper>{element}</Wrapper>
