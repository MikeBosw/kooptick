import React, { FunctionComponent, useEffect, useState } from "react"
import { alpha, darken, lighten } from "@mui/material/styles"
import makeStyles from "@mui/styles/makeStyles"
import AlertPopUp from "./alert"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import stylez from "../styles/Home.module.css"
import Logo from "./logo"
import { SignOutLink } from "./sign-in-up-out-link"
import WhenReady from "./when-ready"
import { Grid, LinearProgress, Theme, Typography } from "@mui/material"
import { useRouter } from "next/router"
import { useLoadingEffect, useLoadingGate } from "../lib/loading/loading-context"
import ContainedIconButton from "./contained-icon-button"
import { ArrowBack, ListAlt, Settings } from "@mui/icons-material"
import Gh from "./grid/gh"
import { useLoadingRouterWithLoadingKey } from "../lib/route/loading-router"
import { joinTheTruthy } from "../lib/text/text"
import { RefreshButton } from "./refresh/refresh-button"
import Gv from "./grid/gv"
import { TermsOfService } from "../pages/terms_of_service"
import Announce from "./announce/announce"
import { PrivacyPolicy } from "../pages/privacy"
import { Routes } from "../lib/route/route"
import ErrorBoundaryClassic from "./error-boundary/error-boundary"
import { Paywall } from "./kubscription/paywall"
import DevTools from "./dev-tools/dev-tools"
import { useValuationStore } from "../lib/data/store/valuation-store-context"
import { DefaultBookingValuationProvider } from "../lib/data/store/booking-valuation-context"
import { useDefaultBookingValuationStream } from "../lib/data/booking-valuation-ops"
import { Waitlist } from "./waitlist/waitlist"
import { KooptianUpdater } from "./kooptian-updater/kooptian-updater"

const useStyles = makeStyles((theme: Theme) => ({
  background: {
    background: theme.palette.background.default,
  },
  backgroundLight: {
    background: lighten(theme.palette.background.default, 0.5),
  },
  mainGrid: {
    width: "100vw",
    height: "calc(100vh - 150px)",
    display: "flex",
    flex: "auto",
  },
  mainGridWithoutHeader: {
    width: "100vw",
    height: "calc(100vh - 50px)",
    display: "flex",
    flex: "auto",
  },
  middleGrid: {
    height: "calc(100vh - 150px)",
    width: "100vw !important",
    overflowY: "scroll",
  },
  middleGridWithoutHeader: {
    height: "calc(100vh - 50px)",
    width: "100vw !important",
    overflowY: "scroll",
  },
  floatingRight: {
    position: "absolute",
    right: 0,
  },
  floatingLeft: {
    position: "absolute",
    left: 0,
  },
  captionAdjusted: {
    top: theme.spacing(2.625),
  },
  layout: {
    margin: theme.spacing(4),
  },
  layoutNoHeader: {},
  contentInsideLayout: {
    height: "100%",
  },
  navButtons: {
    padding: theme.spacing(),
  },
  footer: {
    width: "100%",
    height: "50px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: darken(theme.palette.primary.dark, 0.5),
    borderTop: `${alpha(theme.palette.secondary.main, 0.1)} solid 1px`,
  },
}))

const HomeButton: FunctionComponent = () => {
  const { goToRoute } = useLoadingRouterWithLoadingKey("global-to-dashboard")
  return (
    <ContainedIconButton caption={"Home"} onClick={() => goToRoute("/dashboard", "on-click")}>
      <ListAlt />
    </ContainedIconButton>
  )
}

const SettingsButton: FunctionComponent = () => {
  const { goToRoute } = useLoadingRouterWithLoadingKey("global-to-settings")
  return (
    <ContainedIconButton caption={"Settings"} onClick={() => goToRoute("/settings", "on-click")}>
      <Settings />
    </ContainedIconButton>
  )
}

const NavButtonsRight: FunctionComponent<{ className?: string }> = ({ className }) => {
  const classes = useStyles()
  return (
    <div className={`${className} ${classes.navButtons}`}>
      <Gh>
        <RefreshButton />
        <HomeButton />
        <SettingsButton />
      </Gh>
    </div>
  )
}

const NavButtonsLeft: FunctionComponent<{ className?: string }> = ({ className }) => {
  const classes = useStyles()
  const router = useRouter()
  const isHome = router.asPath.startsWith("/dashboard")
  return (
    <div className={`${className} ${classes.navButtons}`}>
      <Gh>
        <ContainedIconButton disabled={isHome}>
          <ArrowBack onClick={router.back} />
        </ContainedIconButton>
      </Gh>
    </div>
  )
}

const WithDefaultBookingValuation: React.FunctionComponent = ({ children }) => {
  const store = useValuationStore()
  const { data: fromStore } = store.getOrCreateBookingDefault()
  const { data: fromStream } = useDefaultBookingValuationStream()
  return (
    <DefaultBookingValuationProvider value={fromStore || fromStream || undefined}>
      {children}
    </DefaultBookingValuationProvider>
  )
}

let isPageUnloading = false

const Layout: React.FunctionComponent<{
  restricted: boolean
  optimisticAuth?: boolean
  noControls?: boolean
  redirectIfLoggedOut?: string
}> = ({ restricted, optimisticAuth, noControls, redirectIfLoggedOut, children }) => {
  const classes = useStyles()
  useEffect(() => {
    isPageUnloading = false
  }, [(isPageUnloading = true)])
  const { alerts } = useAlerts()
  const { kooptian, ktg, loading: loadingAuth, signingIn, auth } = useAuth()
  const {
    loading: { fullScreen: showFullScreenLoading, overlay: showOverlayLoading },
  } = useLoadingGate()
  const signedIn = !!kooptian && !!ktg
  const router = useRouter()
  const authIsMissing = (restricted || signingIn) && !signedIn
  useLoadingEffect("loading-auth", {
    authIsMissing: !optimisticAuth && authIsMissing,
    loadingAuth: !optimisticAuth && loadingAuth,
  })
  useEffect(() => {
    if (restricted && !loadingAuth && !signingIn && !signedIn) {
      if (!auth.getSignedInDestination()) {
        auth.setSignedInDestination(router.asPath)
      }
      console.log("cannot access this page when logged out; redirecting")
      Routes.go(router, redirectIfLoggedOut || "/", "non-click").then()
    }
  }, [signingIn, signedIn, loadingAuth])
  const showLoggedInFrame = restricted || signingIn || signedIn
  const [readyToRender, setReadyToRender] = useState(false)
  useEffect(() => {
    setReadyToRender(!authIsMissing)
  }, [])
  return (
    <Main
      header={showLoggedInFrame}
      signOutButton={showLoggedInFrame}
      footerText={authIsMissing && loadingAuth ? "Loading..." : undefined}
      noControls={noControls}
      showLoadingOverlay={!showFullScreenLoading && showOverlayLoading}
      restricted={restricted}
    >
      <WhenReady loading={showFullScreenLoading}>
        <span className={showLoggedInFrame ? classes.layout : classes.layoutNoHeader}>
          {readyToRender && <WithDefaultBookingValuation>{children}</WithDefaultBookingValuation>}
          {readyToRender && !!alerts.length && <AlertPopUp alert={alerts[alerts.length - 1]} />}
        </span>
      </WhenReady>
    </Main>
  )
}

const Main: React.FunctionComponent<{
  header: boolean
  signOutButton: boolean
  footerText?: string
  noControls?: boolean
  showLoadingOverlay: boolean
  restricted: boolean
}> = ({
  header,
  signOutButton,
  footerText,
  noControls,
  showLoadingOverlay,
  restricted,
  children,
}) => {
  const classes = useStyles()
  const [showTos, setShowTos] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  return (
    <div className={stylez.container}>
      {restricted && (
        <span>
          <Paywall />
          <Waitlist />
          <DevTools />
          <KooptianUpdater />
        </span>
      )}
      <span>
        <Announce
          open={showTos}
          onClose={() => {
            setShowTos(false)
          }}
          title={"Terms of Service (\"Terms of Use\")"}
        >
          <TermsOfService />
        </Announce>
      </span>
      <span>
        <Announce
          open={showPrivacy}
          onClose={() => {
            setShowPrivacy(false)
          }}
          title={"Privacy Policy"}
        >
          <PrivacyPolicy />
        </Announce>
      </span>
      <header
        className={joinTheTruthy([
          stylez.header,
          header ? classes.backgroundLight : classes.background,
        ])}
        style={
          header
            ? {}
            : {
              display: "none",
            }
        }
      >
        {header && !noControls && <NavButtonsLeft className={classes.floatingLeft} />}
        {header && <Logo />}
        {header && !noControls && (
          <NavButtonsRight className={`${classes.floatingRight} ${classes.captionAdjusted}`} />
        )}
      </header>
      {showLoadingOverlay && (
        <LinearProgress
          style={{ width: "100%", position: "absolute", top: "97px" }}
          color={"secondary"}
          variant={"indeterminate"}
        />
      )}
      <main
        className={classes.background}
        style={{
          background: "radial-gradient(circle, rgba(254,253,252,1) 40%, rgba(3,114,126,0.15) 85% )",
        }}
      >
        <Grid
          container
          direction={"column"}
          alignContent={"center"}
          alignItems={"center"}
          className={header ? classes.mainGrid : classes.mainGridWithoutHeader}
          justifyContent={"center"}
          spacing={0}
        >
          <Grid item>
            <Grid
              container
              direction={"row"}
              className={header ? classes.middleGrid : classes.middleGridWithoutHeader}
              spacing={0}
              justifyContent={"center"}
              alignContent={"stretch"}
              alignItems={"center"}
            >
              <Grid item>
                <Grid container direction={"column"} spacing={0}>
                  <Grid item>
                    <ErrorBoundaryClassic>{children}</ErrorBoundaryClassic>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </main>
      <footer className={joinTheTruthy([stylez.footer, classes.footer])}>
        <Gh>
          <Gv squish>
            <div style={signOutButton ? {} : { marginTop: "5px", marginBottom: "5px" }}>
              {signOutButton ? (
                <SignOutLink />
              ) : (
                <span style={{ color: "white" }}>
                  {footerText || "Invoices for busy property managers."}
                </span>
              )}
            </div>
            {!signOutButton && (
              <div>
                <Gh>
                  <a
                    href={"#tos"}
                    onClick={(e) => {
                      e.preventDefault()
                      setShowPrivacy(false)
                      setShowTos(true)
                    }}
                  >
                    <Typography
                      variant={"body1"}
                      style={{
                        color: "rgba(255, 255, 255, .7)",
                        paddingLeft: "10px",
                        fontSize: "0.75em",
                      }}
                    >
                      Terms of Use
                    </Typography>
                  </a>
                  <div style={{ color: "rgba(255, 255, 255, .7)", fontSize: "0.75em" }}>|</div>
                  <a
                    href={"#privacy"}
                    onClick={(e) => {
                      e.preventDefault()
                      setShowPrivacy(true)
                      setShowTos(false)
                    }}
                  >
                    <Typography
                      variant={"body1"}
                      style={{
                        color: "rgba(255, 255, 255, .7)",
                        paddingRight: "10px",
                        fontSize: "0.75em",
                      }}
                    >
                      Privacy Policy
                    </Typography>
                  </a>
                </Gh>
              </div>
            )}
          </Gv>
        </Gh>
      </footer>
    </div>
  )
}

export default Layout
