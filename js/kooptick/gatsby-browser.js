import React from 'react'
import 'normalize.css'
import 'prismjs/themes/prism-okaidia.css'
import './font_title.css'
import './font_primary.css'
import './global.css'
import { Services } from './src/services/services'
import { ServicesProvider } from './src/containers/Serviced'
import { Auth } from './src/services/auth'
import { Streem } from './src/services/streem'
import { Hoom } from './src/services/hoom'
import { Spaghetti } from './src/spaghetti/Spaghetti'
import { SpaghettiProvider } from './src/containers/Spaghetti'
import { Realtor } from './src/services/realtor'
import { RealtyProvider } from './src/state/RealtyState'
import { AuthProvider } from './src/state/AuthState'

class Wrapper extends React.Component {
  constructor(props, context) {
    super(props, context)
    this.onSpaghettiChange = this.onSpaghettiChange.bind(this)
    const spaghetti = new Spaghetti(this.onSpaghettiChange)

    const hoom = new Hoom()

    const realtor = new Realtor(hoom, realties => {
      spaghetti.realtySpaghetti.setRealties(realties)
    })

    const streem = new Streem([realtor])

    const onAuth = (userInfo, accessToken) => {
      spaghetti.onAuth(userInfo)
      streem.onAuth(accessToken, userInfo.id)
      hoom.onAuth(accessToken)
    }

    const onSignOut = () => {
      spaghetti.onSignOut()
      streem.onSignOut()
      hoom.onSignOut()
    }

    const auth = new Auth(hoom, onAuth, onSignOut)

    const services = new Services(auth, realtor)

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
    return (
      <SpaghettiProvider value={spaghetti}>
        <AuthProvider value={spaghetti.authSpaghetti.state}>
          <RealtyProvider value={spaghetti.realtySpaghetti.state}>
            <ServicesProvider value={services}>{this.props.children}</ServicesProvider>
          </RealtyProvider>
        </AuthProvider>
      </SpaghettiProvider>
    )
  }
}

export const wrapRootElement = ({ element }) => <Wrapper>{element}</Wrapper>
