import React, { useEffect, useState } from "react"
import styles from "../styles/Home.module.css"
import { SignInUpLink } from "../component/sign-in-up-out-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import Logo from "../component/logo"
import { useImportStream } from "../lib/data/integration-ops"
import { useRouter } from "next/router"
import WhenReady from "../component/when-ready"
import { Fade } from "@material-ui/core"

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
  const router = useRouter()
  useEffect(() => {
    if (error || loading) {
      return
    }
    const importState = data?.import?.state
    if (importState?.ever_succeeded) {
      router.push("/dashboard").then()
    } else {
      if (importState?.id && !importState.ever_succeeded && !importState.most_recent_terminated) {
        router.push("/onboard/await").then()
        return
      }
      if (importState?.id && importState.ever_succeeded) {
        router.push("/onboard/success").then()
        return
      }
      router.push("/onboard/start").then()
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
      <Logo />

      <p className={styles.spacer} />

      <p className={styles.description}>Invoicing for Airbnb with Hostfully.</p>

      <p className={styles.description}>Save hours of time, every week.</p>

      <Fade in={!loading && !auth.kooptian}>
        <p className={styles.description}>
          <SignInUpLink up /> to try it out, or <SignInUpLink in />.
        </p>
      </Fade>
    </span>
  )
}

export default Home
