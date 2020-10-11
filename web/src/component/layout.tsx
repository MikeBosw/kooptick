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
  mainGrid: {
    width: "100vw",
    height: "calc(100vh - 200px)",
    display: "flex",
    flex: "auto",
  },
  middleGrid: {
    height: "calc(100vh - 200px)",
    width: "100vw",
    // background: "rgba(144, 88, 150, .1)"
  },
  layout: {
    margin: theme.spacing() * 4,
  },
}))

const Layout: React.FunctionComponent<{ restricted: boolean; stretch?: boolean }> = ({
  restricted,
  stretch,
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
      stretch={stretch === undefined ? true : stretch}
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
  stretch: boolean
}> = ({ header, signOutButton, footerText, stretch, children }) => {
  const classes = useStyles()
  return (
    <div className={stylez.container}>
      {header && (
        <header className={stylez.header}>
          <Logo />
        </header>
      )}
      <main className={stretch ? undefined : stylez.mainUnstretched}>
        {stretch ? (
          <Grid
            container
            direction={"row"}
            alignContent={"stretch"}
            alignItems={"stretch"}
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
                alignContent={"stretch"}
                alignItems={"stretch"}
              >
                <Grid item style={{ height: "100%", width: "100%" }}>
                  {children}
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        ) : (
          <span>{children}</span>
        )}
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
