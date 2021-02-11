import React, { useEffect, useState } from "react"
import styles from "../styles/Home.module.css"
import { SignInUpLink } from "../component/sign-in-up-out-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import Logo from "../component/logo"
import { useImportStream } from "../lib/data/integration-ops"
import WhenReady from "../component/when-ready"
import { Divider, Fade } from "@material-ui/core"
import { useLoadingRouterWithLoadingKey } from "../lib/route/loading-router"

function Home(): JSX.Element {
  return (
    <Layout restricted={false}>
      <HomeElement />
    </Layout>
  )
}

const HomeElement = (): JSX.Element => {
  const { kooptian } = useAuth()
  return kooptian ? <SignedInElement /> : <SignedOutElement />
}

const SignedInElement: React.FunctionComponent = () => {
  const { data, error, loading } = useImportStream()
  const router = useLoadingRouterWithLoadingKey("from-landing-page-to-default-page")
  useEffect(() => {
    if (error || loading) {
      return
    }
    const importState = data?.import?.state
    if (importState?.ever_succeeded) {
      router.goToRoute("/dashboard")
    } else {
      if (importState?.id && !importState.ever_succeeded && !importState.most_recent_terminated) {
        router.goToRoute("/onboard/await")
        return
      }
      if (importState?.id && importState.ever_succeeded) {
        router.goToRoute("/onboard/success")
        return
      }
      router.goToRoute("/onboard/start")
      return
    }
  }, [data, error, loading])
  return (
    <WhenReady error={error} loading={true}>
      <span />
    </WhenReady>
  )
}

const SignedOutElement: React.FunctionComponent = () => {
  const auth = useAuth()
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    setLoading(auth.loading)
  }, [auth.loading])
  return (
    <span>
      <Logo landing />

      <p className={styles.spacer} style={{ width: "400px" }}>
        <div style={{ height: "10px" }}>&nbsp;</div>
        <Divider />
      </p>

      <p className={styles.description}>Invoicing for Airbnb with Hostfully.</p>

      <p className={styles.description}>Time is money. Save it.</p>

      <Fade in={!loading && !auth.kooptian}>
        <p className={styles.description}>
          <SignInUpLink up /> or <SignInUpLink in />
        </p>
      </Fade>
    </span>
  )
}

export default Home
