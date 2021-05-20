import React, { FunctionComponent, useEffect, useState } from "react"
import { darken, fade, lighten, makeStyles } from "@material-ui/core/styles"
import AlertPopUp from "./alert"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import stylez from "../styles/Home.module.css"
import Logo from "./logo"
import { SignOutLink } from "./sign-in-up-out-link"
import WhenReady from "./when-ready"
import { Grid, LinearProgress, Theme, Typography } from "@material-ui/core"
import { useRouter } from "next/router"
import { useLoadingEffect, useLoadingGate } from "../lib/loading/loading-context"
import ContainedIconButton from "./contained-icon-button"
import {
  ArrowBack,
  Error,
  HourglassEmpty,
  ListAlt,
  Settings,
  Sync,
  ThumbUp,
  Warning,
} from "@material-ui/icons"
import Gh from "./grid/gh"
import { useLoadingRouterWithLoadingKey } from "../lib/route/loading-router"
import { joinTheTruthy } from "../lib/text/text"
import {
  useCreateImportRefreshRequest,
  useDeleteImportRefreshRequest,
  useImportRefreshStream,
} from "../lib/data/integration-ops"
import moment from "moment"
import { Refreshes, RefreshStatusName } from "../entity/refresh"
import Announce from "./announce/announce"
import Gv from "./grid/gv"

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
    width: "100vw",
    overflowY: "scroll",
  },
  middleGridWithoutHeader: {
    height: "calc(100vh - 50px)",
    width: "100vw",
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
    top: theme.spacing() * 2.625,
  },
  layout: {
    margin: theme.spacing() * 4,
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
    borderTop: `${fade(theme.palette.secondary.main, 0.1)} solid 1px`,
  },
}))

const HomeButton: FunctionComponent = () => {
  const { goToRoute: goToDashboard } = useLoadingRouterWithLoadingKey("global-to-dashboard")
  return (
    <ContainedIconButton caption={"Home"} onClick={() => goToDashboard("/dashboard")}>
      <ListAlt />
    </ContainedIconButton>
  )
}

const SettingsButton: FunctionComponent = () => {
  const { goToRoute: goToSettings } = useLoadingRouterWithLoadingKey("global-to-settings")
  return (
    <ContainedIconButton caption={"Settings"} onClick={() => goToSettings("/settings")}>
      <Settings />
    </ContainedIconButton>
  )
}

const RefreshInfoBox: FunctionComponent<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { data, error } = useImportRefreshStream()
  const { loading: loadingAuth, signingIn } = useAuth()
  const { alerter } = useAlerts()
  const deleteImportRefreshRequest = useDeleteImportRefreshRequest()
  if (!error && !data?.refresh) {
    return <span />
  }
  let title: string
  let uhOh: boolean
  let alert: { key: string; message: string } | undefined
  let deleteOnClose: boolean
  const messages: Array<string> = []
  if (error && !loadingAuth && !signingIn) {
    title = "Unable to refresh at this time."
    messages.push("Please contact help@kooptick.com and include the message below.")
    messages.push(error.message)
    alert = { key: "kooptian unable to query refreshes", message: error.message }
    uhOh = true
    deleteOnClose = false
  } else {
    if (!data?.refresh || loadingAuth || signingIn) {
      title = "Loading Kooptick."
      messages.push("Kooptick is loading right now.")
      messages.push("Once it has finished, you can use the refresh feature.")
      uhOh = false
    } else {
      const state = Refreshes.getStatus(data.refresh)
      const secsAgo = data.refresh.when_terminated
        ? Math.round(moment().diff(moment(data.refresh.when_terminated), "seconds"))
        : 0
      uhOh = state.name !== "succeeded" && state.name !== "underway"
      switch (state.name) {
      case "ackOverdue":
        title = "Progress is suspiciously slow."
        messages.push("Refreshes may not be available right now.")
        messages.push("Kooptick support has been notified of this issue.")
        messages.push("If the problem persists, please email help@kooptick.com.")
        alert = {
          key: "refresh not acked fast enough",
          message: `refresh not acked in ${Math.round(
            moment().diff(moment(data.refresh.when_requested), "seconds")
          )}s`,
        }
        deleteOnClose = true
        break
      case "rejected":
        title = "Refresh is not available just yet."
        messages.push(state.remark)
        alert = { key: "refresh rejected", message: state.remark }
        deleteOnClose = true
        break
      case "failed":
      case "stuck":
        title = "Refresh did not succeed."
        messages.push("An error occurred. Sorry!")
        messages.push("Kooptick support has been notified of this issue.")
        messages.push("If it happens again, please email help@kooptick.com.")
        alert = { key: `refresh ${state.name}`, message: "refresh failed" }
        deleteOnClose = true
        break
      case "underway":
        title = "Your refresh is underway."
        messages.push("Kooptick is now loading your latest Hostfully info.")
        messages.push(
          `You began this refresh at ${moment(data.refresh.when_requested)
            .toDate()
            .toLocaleTimeString()}.`
        )
        break
      case "slow":
        title = "Refresh is taking a while."
        messages.push("The refresh is taking a while, but is making progress.")
        break
      case "glacial":
        title = "Refresh is taking way too long."
        messages.push("The refresh is making progress, but it's taking a long time.")
        messages.push("If this happens again, please email help@kooptick.com.")
        messages.push("Kooptick support has been notified of this issue.")
        alert = {
          key: "refresh is taking a looong time",
          message: `refresh has taken way too long (${Math.round(
            moment(data.refresh.when_requested).diff(moment(), "seconds")
          )}s)`,
        }
        break
      case "succeeded":
        title = "Refresh completed just now."
        messages.push(`Data was refreshed ${secsAgo} ${secsAgo === 1 ? "" : "seconds"} ago.`)
        deleteOnClose = true
        break
      }
    }
  }
  if (alert) {
    alerter.tellAdmin(alert.key, alert.message, error)
  }
  const doClose = () => {
    if (deleteOnClose && data && data.refresh) {
      deleteImportRefreshRequest(data.refresh).then()
    }
    onClose()
  }
  return (
    <Announce open={open} onClose={doClose} title={title} warning={uhOh}>
      <Gv>
        {messages.map((value, index) => (
          <div key={index}>
            <Typography>{value}</Typography>
          </div>
        ))}
      </Gv>
    </Announce>
  )
}

const RefreshButton: FunctionComponent<{ showRefreshStatus: () => void }> = ({
  showRefreshStatus,
}) => {
  const { data, error, loading } = useImportRefreshStream()
  const createImportRefreshRequest = useCreateImportRefreshRequest()
  let state: "disabled" | "error" | "ready" | RefreshStatusName
  if (loading) {
    state = "disabled"
  } else if (error) {
    state = "error"
  } else if (!data?.refresh) {
    state = "ready"
  } else {
    state = Refreshes.getStatus(data.refresh).name
  }
  const onClick = () => {
    if (state === "ready") {
      createImportRefreshRequest()
        .then(() => {
          console.log("submitted new refresh request")
        })
        .catch((e) => {
          console.log("got this error:", e)
        })
      return
    }
    showRefreshStatus()
  }
  return (
    <ContainedIconButton color={"primary"} caption={"Refresh"} onClick={onClick}>
      {state === "underway" || state === "disabled" ? (
        <HourglassEmpty />
      ) : state === "slow" || state === "ackOverdue" ? (
        <Warning style={{ color: "rgb(255,200,0)" }} />
      ) : ["stuck", "error", "failed", "glacial", "rejected"].includes(state) ? (
        <Error style={{ color: "rgb(255,155,0)" }} />
      ) : state === "succeeded" ? (
        <ThumbUp />
      ) : (
        <Sync />
      )}
    </ContainedIconButton>
  )
}

const NavButtonsRight: FunctionComponent<{ className?: string }> = ({ className }) => {
  const classes = useStyles()
  const [showRefreshInfo, setShowRefreshInfo] = useState(false)
  return (
    <div className={`${className} ${classes.navButtons}`}>
      <RefreshInfoBox open={showRefreshInfo} onClose={() => setShowRefreshInfo(false)} />
      <Gh>
        <RefreshButton showRefreshStatus={() => setShowRefreshInfo(true)} />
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

const Layout: React.FunctionComponent<{
  restricted: boolean
  optimisticAuth?: boolean
  noControls?: boolean
}> = ({ restricted, optimisticAuth, noControls, children }) => {
  const classes = useStyles()
  const { alerts } = useAlerts()
  const { kooptian, ktg, loading: loadingAuth, signingIn } = useAuth()
  const {
    loading: { fullScreen: showFullScreenLoading, overlay: showOverlayLoading },
  } = useLoadingGate()
  const signedIn = !!kooptian && !!ktg
  const router = useRouter()
  const authIsMissing = (restricted || signingIn) && !signedIn
  useLoadingEffect("loading-auth", !optimisticAuth && authIsMissing && loadingAuth, [
    optimisticAuth,
    authIsMissing,
    loadingAuth,
  ])
  useEffect(() => {
    if (restricted && !loadingAuth && !signingIn && !signedIn) {
      console.log("cannot access this page when logged out; redirecting")
      router.push("/").then()
    }
  }, [signedIn, loadingAuth])
  const showLoggedInFrame = restricted || signingIn || signedIn
  return (
    <Main
      header={showLoggedInFrame}
      signOutButton={showLoggedInFrame}
      footerText={authIsMissing && loadingAuth ? "Loading..." : undefined}
      noControls={noControls}
      showLoadingOverlay={!showFullScreenLoading && showOverlayLoading}
    >
      <WhenReady loading={showFullScreenLoading}>
        <span className={showLoggedInFrame ? classes.layout : classes.layoutNoHeader}>
          {!authIsMissing && children}
          {!authIsMissing && !!alerts.length && <AlertPopUp alert={alerts[alerts.length - 1]} />}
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
}> = ({ header, signOutButton, footerText, noControls, showLoadingOverlay, children }) => {
  const classes = useStyles()
  return (
    <div className={stylez.container}>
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
      <main className={classes.background}>
        <Grid
          container
          direction={"column"}
          alignContent={"center"}
          alignItems={"center"}
          className={header ? classes.mainGrid : classes.mainGridWithoutHeader}
          justify={"center"}
          spacing={0}
        >
          <Grid item>
            <Grid
              container
              direction={"row"}
              className={header ? classes.middleGrid : classes.middleGridWithoutHeader}
              spacing={0}
              justify={"center"}
              alignContent={"stretch"}
              alignItems={"center"}
            >
              <Grid item>
                <Grid container direction={"column"} spacing={0}>
                  <Grid item>{children}</Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </main>
      <footer className={joinTheTruthy([stylez.footer, classes.footer])}>
        {signOutButton ? (
          <SignOutLink />
        ) : (
          <span style={{ color: "white" }}>
            {footerText || "Invoices for busy property managers."}
          </span>
        )}
      </footer>
    </div>
  )
}

export default Layout
