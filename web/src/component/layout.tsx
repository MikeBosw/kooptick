import React, { useEffect } from "react"
import { makeStyles } from "@material-ui/core/styles"
import AlertPopUp from "./alert"
import { useAlerts } from "../lib/alerts/alerts-context"
import { useAuth } from "../lib/auth/auth-context"
import { AuthLoadingScreen } from "./auth-loading-screen"
import stylez from "../styles/Home.module.css"
import Logo from "./logo"

const styles = () => ({
  layout: {},
})

const useStyles = makeStyles(styles)

const Layout: React.FunctionComponent<{ restricted: boolean; header?: boolean }> = ({
  restricted,
  header,
  children,
}) => {
  const classes = useStyles()
  const { alerts } = useAlerts()
  const { auth, kooptian, pending } = useAuth()
  const authIsMissing = restricted && !kooptian
  useEffect(() => {
    if (authIsMissing && !pending) {
      auth.signIn().then()
    }
  }, [kooptian])
  let authNotification: string
  if (authIsMissing) {
    if (!pending) {
      authNotification = "Sign-in required. Redirecting..."
    } else {
      authNotification = "Signing you back in..."
    }
  } else {
    authNotification = ""
  }
  return (
    <Main header={header === undefined ? !pending && !!kooptian : header}>
      <span className={classes.layout}>
        {!authIsMissing && children}
        {!authIsMissing && !!alerts.length && <AlertPopUp alert={alerts[alerts.length - 1]} />}
        {authIsMissing && <AuthLoadingScreen title={authNotification} loading={authIsMissing} />}
      </span>
    </Main>
  )
}

const Main: React.FunctionComponent<{ header: boolean }> = ({ header, children }) => {
  return (
    <div className={stylez.container}>
      {header && (
        <header className={stylez.header}>
          <Logo />
        </header>
      )}
      <main className={stylez.main}>{children}</main>
      <footer className={stylez.footer}>
        An intuitive app for simplifying property management.
      </footer>
    </div>
  )
}

export default Layout
