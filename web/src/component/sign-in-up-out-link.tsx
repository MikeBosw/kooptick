import React, { FunctionComponent, useEffect, useState } from "react"
import { useAsyncFn } from "../lib/react-async"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import { KtLink } from "./kt-link"
import { Link, Typography } from "@material-ui/core"

import { lighten, makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"

const useStyles = makeStyles((theme: Theme) => ({
  signOutLink: {
    color: lighten("#2aa8b6", 0.66),
  },
  loginStatus: {
    color: "white",
  },
}))

export const SignInUpLink: FunctionComponent<
  { up: true; in?: undefined | false } | { in: true; up?: undefined | false }
> = ({ up }) => {
  const { alerter } = useAlerts()
  const { auth, kooptian } = useAuth()
  if (kooptian) {
    return <span />
  }
  const { execute, status } = useAsyncFn((up ? auth.signUp : auth.signIn).bind(auth), {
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
  const classes = useStyles()
  const { auth, kooptian } = useAuth()
  const [isSignedIn, setIsSignedIn] = useState(false)
  // this effect shouldn't be necessary but there is a bug somewhere that is causing React to fail
  // to re-render this component upon auth state changes. it's a total hack.
  useEffect(() => {
    const t = setTimeout(() => {
      if (!!kooptian != isSignedIn) {
        setIsSignedIn(!!kooptian)
      }
    }, 250)
    return () => clearTimeout(t)
  }, [kooptian])
  const signOut = auth.signOut.bind(auth)
  return (
    <div>
      <Link
        className={classes.signOutLink}
        style={
          isSignedIn
            ? {
              cursor: "pointer",
              fontWeight: 500,
            }
            : {
              cursor: "not-allowed",
              pointerEvents: "none",
              fontWeight: 500,
            }
        }
        onClick={() => {
          signOut()
        }}
      >
        Sign Out
      </Link>
      <div>
        <Typography className={classes.loginStatus} variant={"caption"}>
          {kooptian?.email || "loading..."}
        </Typography>
      </div>
    </div>
  )
}
