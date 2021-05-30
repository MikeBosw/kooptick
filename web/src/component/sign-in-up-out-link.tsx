import React, { FunctionComponent, MouseEventHandler, useEffect, useState } from "react"
import { useAsyncFn } from "../lib/react-async"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import { KtLink } from "./kt-link"
import { Checkbox, FormControlLabel, Link, Typography } from "@material-ui/core"

import { lighten, makeStyles } from "@material-ui/core/styles"
import Confirm from "./confirm/confirm"
import Gh from "./grid/gh"
import Announce from "./announce/announce"
import { TermsOfService } from "../pages/terms_of_service"

const ENABLE_CLICK_WRAP = false

const useStyles = makeStyles(() => ({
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
  const [showClickWrap, setShowClickWrap] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [showTos, setShowTos] = useState(false)
  if (kooptian) {
    return <span />
  }
  const { execute, status } = useAsyncFn((up ? auth.signUp : auth.signIn).bind(auth), {
    onError: (e) => {
      alerter.tellKooptian(`Sorry! That sign-in did not work. ${e.toString()}`)
    },
  })
  const onConfirmTos: MouseEventHandler = (e) => {
    e.stopPropagation()
    setShowClickWrap(false)
    execute().then()
  }
  const onCancelTos: MouseEventHandler = (e) => {
    e.stopPropagation()
    setShowClickWrap(false)
  }
  const onSignUpClick = () => {
    setAccepted(false)
    setShowClickWrap(true)
  }
  return (
    <KtLink
      href={"#"}
      onClick={up && ENABLE_CLICK_WRAP ? onSignUpClick : execute}
      loading={status === "pending"}
    >
      <span>
        {up && ENABLE_CLICK_WRAP && (
          <Confirm
            canConfirm={accepted}
            onConfirm={onConfirmTos}
            onCancel={onCancelTos}
            open={showClickWrap}
            title={"Create a Kooptick account?"}
          >
            <Gh>
              <FormControlLabel
                onClick={(e) => {
                  e.stopPropagation()
                }}
                control={
                  <Checkbox
                    checked={accepted}
                    onClick={(e) => {
                      e.stopPropagation()
                      setAccepted(!accepted)
                    }}
                  />
                }
                label={
                  <Typography>
                    I have read and accepted the{" "}
                    <KtLink
                      href={"/terms_of_service"}
                      onClick={() => {
                        setShowClickWrap(false)
                        setShowTos(true)
                      }}
                    >
                      Terms of Service
                    </KtLink>
                    .
                  </Typography>
                }
              />
            </Gh>
          </Confirm>
        )}
        {up && ENABLE_CLICK_WRAP && (
          <Announce
            open={showTos}
            onClose={() => {
              setShowTos(false)
              setShowClickWrap(true)
            }}
            title={"Terms of Service (\"Terms of Use\")"}
          >
            <TermsOfService />
          </Announce>
        )}
      </span>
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
