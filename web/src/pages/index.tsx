import React, { useEffect } from "react"
import styles from "../styles/Home.module.css"
import stylez from "../styles/Home.module.css"
import { SignInLink } from "../component/sign-in-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import Logo from "../component/logo"
import { useImportStream } from "../lib/integration/integration-ops"
import { useRouter } from "next/router"
import WhenReady from "../component/when-ready"

function Home(): JSX.Element {
  return (
    <Layout restricted={false} stretch={false}>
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
    if (data?.import_state?.succeeded_ever) {
      router.push("/dashboard").then()
    } else {
      if (data?.id && !data.import_state?.succeeded_ever && !data.import_state?.terminated) {
        router.push("/onboard/await").then()
        return
      }
      if (data?.id && !!data.import_state?.succeeded_ever) {
        router.push("/onboard/success").then()
        return
      }
      router.push("/onboard/start").then()
      return
    }
  }, [data, error, loading])
  return (
    <WhenReady error={error} loading={loading}>
      <span />
    </WhenReady>
  )
}

const SignedOutElement: React.FunctionComponent = () => {
  return (
    <span>
      <Logo />

      <p className={stylez.spacer} />

      <p className={styles.description}>Invoicing for Hostfully.</p>

      <p className={styles.description}>Save hours of time, every week.</p>

      <p className={styles.description}>
        <SignInLink /> to try it out.
      </p>
    </span>
  )
}

export default Home
