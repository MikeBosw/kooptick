import React from "react"
import type { AppProps } from "next/app"
import "../styles/globals.css"
import { Alerter, AlertState } from "../lib/alerts/alerts"
import { AlertsProvider } from "../lib/alerts/alerts-context"
import { ThemeProvider } from "@material-ui/styles"
import theme from "../lib/theme"
import { Auth, AuthState } from "../lib/auth/auth"
import { AuthProvider } from "../lib/auth/auth-context"

class Kooptick extends React.Component<AppProps, { alertState: AlertState; authState: AuthState }> {
  private readonly services: { alerter: Alerter; auth: Auth }

  constructor(props: Readonly<AppProps>) {
    super(props)
    const setState = this.setState.bind(this)
    const alerter: Alerter = new Alerter((alerts) => setState({ alertState: { alerts, alerter } }))
    const auth: Auth = new Auth((authState) => setState({ authState }))
    this.state = { alertState: { alerts: [], alerter: alerter }, authState: auth.state }
    this.services = { alerter, auth }
  }

  componentDidMount(): void {
    this.services.auth.init().then()
  }

  render(): JSX.Element {
    const { Component, pageProps } = this.props
    return (
      <ThemeProvider theme={theme}>
        <AlertsProvider value={this.state.alertState}>
          <AuthProvider value={this.state.authState}>
            <Component {...pageProps} />
          </AuthProvider>
        </AlertsProvider>
      </ThemeProvider>
    )
  }
}

// Only uncomment this method if you have blocking data requirements for
// every single page in your application. This disables the ability to
// perform automatic static optimization, causing every page in your app to
// be server-side rendered.
//
// MyApp.getInitialProps = async (appContext: AppContext) => {
//   // calls page's `getInitialProps` and fills `appProps.pageProps`
//   const appProps = await App.getInitialProps(appContext);

//   return { ...appProps }
// }

export default Kooptick
