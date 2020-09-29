import React from "react"
import KtLink from "./kt-link"
import { useAsyncFn } from "../lib/react-async"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"

const SignInLink: React.FunctionComponent = () => {
  const { alerter } = useAlerts()
  const { auth, kooptian } = useAuth()
  if (kooptian) {
    return <span />
  }
  const { execute, status } = useAsyncFn(auth.signIn.bind(auth), false, (e) => {
    alerter.tellKooptian(`Sorry! That sign-in did not work. ${e.toString()}`)
  })
  return (
    <KtLink href={"#"} onClick={execute} loading={status === "pending"}>
      Sign Up
    </KtLink>
  )
}

export default SignInLink
