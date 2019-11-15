import React, { useContext, useEffect } from 'react'
import { ServicesContext } from '../context/ServiceContext'
import { navigate } from '@reach/router'
import { AuthContext } from '../context/AuthContext'

export const SignOut = ({ redirect }: { redirect: string; path: string }) => {
  const services = useContext(ServicesContext)
  const authState = useContext(AuthContext)
  useEffect(() => {
    if (authState.userStatus === 'anonymous') {
      return
    }
    const signOut = async () => {
      await navigate(redirect)
      await services.auth.signOut()
    }
    signOut().then()
  })
  return <span />
}
