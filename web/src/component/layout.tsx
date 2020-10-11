import React, { useEffect } from "react"
import { makeStyles } from "@material-ui/core/styles"
import AlertPopUp from "./alert"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import stylez from "../styles/Home.module.css"
import Logo from "./logo"
import { SignOutLink } from "./sign-in-link"
import WhenReady from "./when-ready"
import { Grid } from "@material-ui/core"
import { useRouter } from "next/router"

const useStyles = makeStyles((theme) => ({
  main: {
    padding: 0,
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  mainGrid: {
    width: "100vw",
    height: "calc(100vh - 150px)",
    display: "flex",
    flex: "auto",
  },
  middleGrid: {
    height: "calc(100vh - 150px)",
    width: "100vw",
    // background: "rgba(144, 88, 150, .1)"
  },
  layout: {
    margin: theme.spacing() * 4,
  },
  contentInsideLayout: {
    height: "100%",
  },
}))

const Layout: React.FunctionComponent<{ restricted: boolean; center?: boolean }> = ({
  restricted,
  center,
  children,
}) => {
  const classes = useStyles()
  const { alerts } = useAlerts()
  const { kooptian, pending } = useAuth()
  const router = useRouter()
  const authIsMissing = restricted && !kooptian
  useEffect(() => {
    if (authIsMissing && !pending) {
      router.push("/").then()
    }
  }, [kooptian, pending])
  const showLoggedInFrame = restricted
  return (
    <Main
      header={showLoggedInFrame}
      signOutButton={showLoggedInFrame}
      footerText={pending ? " " : undefined}
      center={center === undefined ? true : center}
    >
      <WhenReady loading={pending}>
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
  center: boolean
}> = ({ header, signOutButton, footerText, center, children }) => {
  const classes = useStyles()
  return (
    <div className={stylez.container}>
      {header && (
        <header className={stylez.header}>
          <Logo />
        </header>
      )}
      <main className={center ? undefined : classes.main}>
        <Grid
          container
          direction={"row"}
          alignContent={"center"}
          alignItems={"center"}
          className={classes.mainGrid}
          justify={"space-around"}
          spacing={0}
        >
          <Grid item>
            <Grid
              container
              direction={"column"}
              className={classes.middleGrid}
              spacing={0}
              alignContent={"center"}
              alignItems={"center"}
            >
              <Grid item className={classes.contentInsideLayout}>
                <span className={classes.contentInsideLayout}>{children}</span>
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
