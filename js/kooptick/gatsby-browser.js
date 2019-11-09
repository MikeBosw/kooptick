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

class Wrapper extends React.Component {
  constructor(props, context) {
    super(props, context)
    this.onSpaghettiChange = this.onSpaghettiChange.bind(this)
    const spaghetti = new Spaghetti(this.onSpaghettiChange)

    const realtor = new Realtor(realties => {
      spaghetti.realtyState.setRealties(realties)
    })

    const streem = new Streem([realtor])

    const onAuth = (userInfo, accessToken) => {
      spaghetti.authState.setUser(userInfo)
      streem.connect(accessToken, userInfo.id)
    }

    const onSignOut = () => {
      spaghetti.authState.clear()
      streem.disconnect()
    }

    const services = new Services(streem, new Auth(new Hoom(), onAuth, onSignOut))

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
        <ServicesProvider value={services}>{this.props.children}</ServicesProvider>
      </SpaghettiProvider>
    )
  }
}

export const wrapRootElement = ({ element }) => <Wrapper>{element}</Wrapper>
