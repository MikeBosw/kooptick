import React, { FunctionComponent } from "react"
import { useAsyncFn } from "../lib/react-async"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import { KtLink } from "./kt-link"
import Gh from "./grid/gh"
import { Typography } from "@material-ui/core"

export const SignInUpLink: FunctionComponent<
  { up: true; in?: undefined | false } | { in: true; up?: undefined | false }
> = ({ up }) => {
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
      {up ? "Sign Up" : "Sign In"}
    </KtLink>
  )
}

export const SignOutLink: FunctionComponent = () => {
  const { auth, kooptian } = useAuth()
  if (!kooptian) {
    return <div>&nbsp;</div>
  }
  return (
    <div>
      <KtLink href={"#"} onClick={auth.signOut.bind(auth)} loading={status === "pending"}>
        Sign Out
      </KtLink>
      <div>
        <Typography variant={"caption"}>{kooptian.email}</Typography>
      </div>
    </div>
  )
}
