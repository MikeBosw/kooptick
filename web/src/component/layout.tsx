import React, { FunctionComponent, useEffect } from "react"
import { makeStyles } from "@material-ui/core/styles"
import AlertPopUp from "./alert"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import stylez from "../styles/Home.module.css"
import Logo from "./logo"
import { SignOutLink } from "./sign-in-up-out-link"
import WhenReady from "./when-ready"
import { Grid } from "@material-ui/core"
import { useRouter } from "next/router"
import { useLoadingGate } from "../lib/loading/loading-context"
import ContainedIconButton from "./contained-icon-button"
import { ArrowBack, ListAlt, Settings } from "@material-ui/icons"
import Gh from "./grid/gh"

const useStyles = makeStyles((theme) => ({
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
    // background: "rgba(144, 88, 150, .1)"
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
  contentInsideLayout: {
    height: "100%",
  },
  navButtons: {
    padding: theme.spacing(),
  },
}))

const NavButtonsRight: FunctionComponent<{ className?: string }> = ({ className }) => {
  const classes = useStyles()
  const router = useRouter()
  return (
    <div className={`${className} ${classes.navButtons}`}>
      <Gh>
        <ContainedIconButton caption={"Home"} onClick={() => router.push("/dashboard")}>
          <ListAlt />
        </ContainedIconButton>
        <ContainedIconButton caption={"Settings"} onClick={() => router.push("/settings")}>
          <Settings />
        </ContainedIconButton>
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
        <ContainedIconButton disabled={isHome} color={"secondary"}>
          <ArrowBack onClick={router.back} />
        </ContainedIconButton>
      </Gh>
    </div>
  )
}

const Layout: React.FunctionComponent<{
  restricted: boolean
  center?: boolean
  noControls?: boolean
}> = ({ restricted, center, noControls, children }) => {
  const classes = useStyles()
  const { alerts } = useAlerts()
  const { kooptian, ktg, loading: loadingAuth, signingIn } = useAuth()
  const { loading: loadingOther } = useLoadingGate()
  const signedIn = !!kooptian && !!ktg
  const router = useRouter()
  const authIsMissing = (restricted || signingIn) && !signedIn
  useEffect(() => {
    if (authIsMissing && !loadingAuth) {
      console.log("cannot access this page when logged out; redirecting")
      router.push("/").then()
    }
  }, [signedIn, loadingAuth])
  const showLoggedInFrame = restricted || signingIn || signedIn
  return (
    <Main
      header={showLoggedInFrame}
      signOutButton={showLoggedInFrame}
      footerText={authIsMissing && loadingAuth ? " " : undefined}
      center={!!center}
      noControls={noControls}
    >
      <WhenReady loading={loadingOther || (authIsMissing && loadingAuth)}>
        <span className={classes.layout}>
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
  center: boolean
}> = ({ header, signOutButton, footerText, center, noControls, children }) => {
  const classes = useStyles()
  return (
    <div className={stylez.container}>
      {header && (
        <header className={stylez.header}>
          {!noControls && <NavButtonsLeft className={classes.floatingLeft} />}
          <Logo />
          {!noControls && (
            <NavButtonsRight className={`${classes.floatingRight} ${classes.captionAdjusted}`} />
          )}
        </header>
      )}
      <main>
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
              className={classes.middleGrid}
              spacing={0}
              justify={"center"}
              alignContent={"stretch"}
              alignItems={center ? "center" : "stretch"}
            >
              <Grid item>
                <Grid container direction={"column"} spacing={0} className={"lolol"}>
                  <Grid item>{children}</Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </main>
      <footer className={stylez.footer}>
        {signOutButton ? (
          <SignOutLink />
        ) : (
          footerText || "An intuitive app for simplifying property management."
        )}
      </footer>
    </div>
  )
}

export default Layout
