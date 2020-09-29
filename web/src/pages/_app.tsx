import React from "react"
import type { AppProps } from "next/app"
import "../styles/globals.css"
import { Alerter, AlertState } from "../lib/alerts/alerts"
import { AlertsProvider } from "../lib/alerts/alerts-context"
import { ThemeProvider } from "@material-ui/styles"
import theme from "../lib/theme"

class Kooptick extends React.Component<AppProps, { alertState: AlertState }> {
  private readonly services: { alerter: Alerter }

  constructor(props: Readonly<AppProps>) {
    super(props)
    const setState = this.setState.bind(this)
    const alerter: Alerter = new Alerter((alerts) => setState({ alertState: { alerts, alerter } }))
    this.state = { alertState: { alerts: [], alerter: alerter } }
    this.services = { alerter }
  }

  render(): JSX.Element {
    const { Component, pageProps } = this.props
    return (
      <ThemeProvider theme={theme}>
        <AlertsProvider value={this.state.alertState}>
          <Component {...pageProps} />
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
