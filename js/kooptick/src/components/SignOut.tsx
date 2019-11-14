import React, { useContext, useEffect } from 'react'
import { ServicesContext } from '../containers/Serviced'
import { navigate } from '@reach/router'
import { AuthContext } from '../state/AuthState'

export const SignOut = ({ redirect }: { redirect: string }) => {
  const services = useContext(ServicesContext)
  const authState = useContext(AuthContext)
  useEffect(() => {
    if (authState.userStatus === 'anonymous') {
      return
    }
    services.auth.signOut().then(async () => {
      await navigate(redirect)
    })
  })
  return <span />
}
