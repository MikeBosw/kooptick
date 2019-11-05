import React from 'react'
import { ServicesContext } from '../containers/Serviced'
import { navigate } from '@reach/router'

export class SignOut extends React.Component<{ redirect: string; path: string }> {
  static contextType = ServicesContext

  componentDidMount(): void {
    const services = this.context
    const { redirect } = this.props
    services!.auth.signOut().then(() => {
      navigate(redirect).then()
    })
  }

  render() {
    return <span />
  }
}
