import React from "react"
import type { AppProps } from "next/app"
import "../styles/globals.css"
import { Alerter, AlertState, createAlerter } from "../lib/alerts/alerts"
import { AlertsProvider } from "../lib/alerts/alerts-context"
import { ThemeProvider } from "@mui/material/styles"
import theme from "../lib/theme"
import { Auth, AuthState, createAuth } from "../lib/auth/auth"
import { AuthProvider, useAuth } from "../lib/auth/auth-context"
import Head from "next/head"
import { ApolloProvider } from "@apollo/client"
import "react-dates/initialize"
import "react-dates/lib/css/_datepicker.css"
import "../styles/react-dates-overrides.css"
import { LoadingProvider, LoadingState } from "../lib/loading/loading-context"
import { LoadingGate } from "../lib/loading/loading"
import { ValuationStoreProvider } from "../lib/data/store/valuation-store-context"
import { KtgClient } from "../lib/ktg/ktg"
import { useInvoices } from "../lib/data/invoice-ops"
import { RefreshManager } from "../lib/refresh/refresh-manager"
import { useImportRefreshStream } from "../lib/data/integration-ops"
import { OnboardManager } from "../lib/onboard/onboard-manager"
import router from "next/router"
import { Onboarded } from "../lib/onboard/onboarded"
import { useKooptianPrefs } from "../lib/data/kooptian-ops"
import { Routes } from "../lib/route/route"
import { Env } from "../lib/env/env"
import { StyledEngineProvider, Theme } from "@mui/material"

declare module "@mui/styles/defaultTheme" {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface DefaultTheme extends Theme {}
}

// for NextJS to build pages server-side.
const FAKE_APOLLO: KtgClient = {} as KtgClient

if (Env.browser) {
  console.log("build id:", process.env.NEXT_PUBLIC_BUILD_ID)
  console.log(
    "build pulled:",
    ((x?: string): string =>
      (x && !Number.isNaN(Number(x)) && new Date(Number(x)).toLocaleString()) ||
      `${x === undefined ? "unspecified" : x}`)(process.env.NEXT_PUBLIC_BUILD_PULL_MS)
  )
}

const Preloader: React.FunctionComponent = () => {
  // kick off any large data fetches in anticipation of the Kooptian's next possible moves.
  useInvoices()
  // kick off any near-ubiquitous data fetches too
  useKooptianPrefs()
  return <span style={{ display: "none" }} />
}

const refreshManager = new RefreshManager()

const DataObservers: React.FunctionComponent = () => {
  const { ktg } = useAuth()
  const { data } = useImportRefreshStream()
  if (ktg && data?.refresh) {
    refreshManager.see(ktg, data.refresh)
  }
  return (
    <span>
      <OnboardManager />
    </span>
  )
}

class Kooptick extends React.Component<
  AppProps,
  { alertState: AlertState; authState: AuthState; loadingState: LoadingState }
> {
  private readonly services: { alerter: Alerter; auth: Auth }
  private unmounting = false

  constructor(props: Readonly<AppProps>) {
    super(props)
    const setState = this.setState.bind(this)
    const auth: Auth = createAuth((authState) => {
      const { kooptian, loading } = authState
      console.info("app auth status:", { kooptian, loading })
      this.setState({ authState })
    })
    const alerter = createAlerter(
      (alerts) => setState({ alertState: { alerts, alerter } }),
      () => auth.state.kooptian,
      () => auth.state.ktg
    )
    const loadingGate = new LoadingGate((loadingState) => {
      if (this.unmounting) {
        return
      }
      setState({ loadingState })
    })
    this.state = {
      alertState: { alerts: [], alerter: alerter },
      authState: auth.state,
      loadingState: {
        loading: {
          fullScreen: loadingGate.loadingFullScreen(),
          overlay: loadingGate.loadingOverlay(),
        },
        setLoading: loadingGate.setLoading,
        setLoadingOverlay: loadingGate.setLoadingOverlay,
      },
    }
    this.services = { alerter, auth }
  }

  componentDidMount(): void {
    // Remove the server-side injected CSS. Something to do with our _document override for MUI.
    // See github.com/mui-org/material-ui/blob/next/examples/nextjs-with-typescript/pages/_app.tsx
    const jssStyles = document.querySelector("#jss-server-side")
    if (jssStyles && jssStyles.parentElement) {
      jssStyles.parentElement.removeChild(jssStyles)
    }
    const authState = this.services.auth.state
    this.setState({ authState })
  }

  componentWillUnmount(): void {
    this.unmounting = true
  }

  render(): JSX.Element {
    const { Component, pageProps } = this.props
    const ktg: KtgClient | undefined = Env.browser ? this.state.authState.ktg : FAKE_APOLLO
    if (Env.browser) {
      const justLanded = ["", "/"].includes(router.asPath) || ["", "/"].includes(router.pathname)
      const hintedSignIn = this.state.authState.auth.getHint() === "signed-in"
      const hintedOnboarding = Onboarded.getHint() === "onboarded"
      if (justLanded) {
        if (hintedSignIn && hintedOnboarding) {
          const destination = this.state.authState.auth.getSignedInDestination() || "/dashboard"
          console.log(`_app.tsx: just landed, navigating to ${destination}`)
          Routes.go(router, destination, "non-click")
            .then(() => console.log("(_app) went from landing page to dashboard"))
            .catch((error) => console.error("(_app) failed to reach dashboard from landing", error))
        } else {
          console.log("cache hints:", { justLanded, hintedSignIn, hintedOnboarding })
        }
      }
    }
    return (
      <React.Fragment>
        <Head>
          <title>Kooptick</title>
        </Head>
        <StyledEngineProvider injectFirst>
          <ThemeProvider theme={theme}>
            <AlertsProvider value={this.state.alertState}>
              <AuthProvider value={this.state.authState}>
                <LoadingProvider value={this.state.loadingState}>
                  <ValuationStoreProvider>
                    {ktg ? (
                      <ApolloProvider client={ktg}>
                        <Preloader />
                        <DataObservers />
                        <Component {...pageProps} />
                      </ApolloProvider>
                    ) : (
                      <Component {...pageProps} />
                    )}
                  </ValuationStoreProvider>
                </LoadingProvider>
              </AuthProvider>
            </AlertsProvider>
          </ThemeProvider>
        </StyledEngineProvider>
      </React.Fragment>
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
