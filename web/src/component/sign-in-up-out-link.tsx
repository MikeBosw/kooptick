import React, { FunctionComponent, MouseEventHandler, useEffect, useState } from "react"
import { useAsyncFn } from "../lib/react-async"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import { KtLink } from "./kt-link"
import { Checkbox, FormControlLabel, Link, Typography } from "@mui/material"

import { lighten } from "@mui/material/styles"
import makeStyles from "@mui/styles/makeStyles"
import Confirm from "./confirm/confirm"
import Gh from "./grid/gh"
import Announce from "./announce/announce"
import { TermsOfService } from "../pages/terms_of_service"
import { PrivacyPolicy } from "../pages/privacy"
import { Cookies } from "../lib/cookies"
import { LAST_PP_OR_TOS_CHANGE } from "./legal/legal"

const ACCEPTED_TOS_AND_PP = "ACCEPTED_TOS_AND_PP"
const ENABLE_CLICK_WRAP = true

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
  const [showPp, setShowPp] = useState(false)
  if (kooptian) {
    return <span />
  }
  const goToSignUp = auth.signUp.bind(auth)
  const goToSignIn = auth.signIn.bind(auth)
  const { execute, status } = useAsyncFn(up ? goToSignUp : goToSignIn, {
    onError: (e) => {
      alerter.tellKooptian(`Sorry! That sign-in did not work. ${e.toString()}`)
    },
  })
  const onConfirmTosAndPp: MouseEventHandler = (e) => {
    e.stopPropagation()
    setShowClickWrap(false)
    Cookies.set(ACCEPTED_TOS_AND_PP, LAST_PP_OR_TOS_CHANGE, 90)
    execute().then()
  }
  const onCancelTosAndPp: MouseEventHandler = (e) => {
    e.stopPropagation()
    setShowClickWrap(false)
  }
  const getAcceptance = () => {
    if (Cookies.get(ACCEPTED_TOS_AND_PP) === LAST_PP_OR_TOS_CHANGE) {
      execute().then()
      return
    }
    setAccepted(false)
    setShowClickWrap(true)
  }
  return (
    <KtLink
      href={"#"}
      onClick={ENABLE_CLICK_WRAP ? getAcceptance : execute}
      loading={status === "pending"}
    >
      <span>
        {ENABLE_CLICK_WRAP && (
          <Confirm
            canConfirm={accepted}
            onConfirm={onConfirmTosAndPp}
            onCancel={onCancelTosAndPp}
            open={showClickWrap}
            title={up ? "Create a Kooptick account?" : "Sign in to Kooptick?"}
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
                        setShowPp(false)
                      }}
                    >
                      Terms of Service
                    </KtLink>{" "}
                    and{" "}
                    <KtLink
                      href={"/terms_of_service"}
                      onClick={() => {
                        setShowClickWrap(false)
                        setShowTos(false)
                        setShowPp(true)
                      }}
                    >
                      Privacy Policy
                    </KtLink>
                    .
                  </Typography>
                }
              />
            </Gh>
          </Confirm>
        )}
        {ENABLE_CLICK_WRAP && (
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
        {ENABLE_CLICK_WRAP && (
          <Announce
            open={showPp}
            onClose={() => {
              setShowPp(false)
              setShowClickWrap(true)
            }}
            title={"Privacy Policy"}
          >
            <PrivacyPolicy />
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
  // for reasons that escape me, the classes sometimes don't get applied to the elements below.
  // we thus apply styles redundantly via style=.
  return (
    <div>
      <Link
        className={classes.signOutLink}
        style={{
          ...(isSignedIn
            ? {
              cursor: "pointer",
              fontWeight: 500,
            }
            : {
              cursor: "not-allowed",
              pointerEvents: "none",
              fontWeight: 500,
            }),
          color: lighten("#2aa8b6", 0.66),
        }}
        onClick={() => {
          signOut()
        }}
      >
        Sign Out
      </Link>
      <div>
        <Typography className={classes.loginStatus} style={{ color: "white" }} variant={"caption"}>
          {kooptian?.email || "loading..."}
        </Typography>
      </div>
    </div>
  )
}
