import React from "react"
import { useAsyncFn } from "../lib/react-async"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import { KtLink } from "./kt-link"

export const SignInLink: React.FunctionComponent = () => {
  const { alerter } = useAlerts()
  const { auth, kooptian } = useAuth()
  if (kooptian) {
    return <span />
  }
  const { execute, status } = useAsyncFn(auth.signIn.bind(auth), {
    onError: (e) => {
      alerter.tellKooptian(`Sorry! That sign-in did not work. ${e.toString()}`)
    },
  })
  return (
    <KtLink href={"#"} onClick={execute} loading={status === "pending"}>
      Sign Up
    </KtLink>
  )
}

export const SignOutLink: React.FunctionComponent = () => {
  const { auth, kooptian } = useAuth()
  if (!kooptian) {
    return <span />
  }
  const { execute, status } = useAsyncFn(auth.signOut.bind(auth))
  return (
    <KtLink href={"#"} onClick={execute} loading={status === "pending"}>
      Sign Out
    </KtLink>
  )
}
