import React from "react"
import styles from "../styles/Home.module.css"
import stylez from "../styles/Home.module.css"
import { SignInLink } from "../component/sign-in-link"
import Layout from "../component/layout"
import { useAuth, useKooptian } from "../lib/auth/auth-context"
import Logo from "../component/logo"
import { KtLinkButton } from "../component/kt-link"
import { useIntegrationStream } from "../lib/integration/integration-ops"
import IntegrationView from "../component/integration/integration-view"
import ErrorText from "../component/error-text"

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

const ViewKooptianGreen: React.FunctionComponent = () => <IntegrationView />

const ViewKooptianAdult: React.FunctionComponent = () => {
  const kooptian = useKooptian()
  return (
    <p className={styles.description}>
      <p className={styles.description}>Welcome, {kooptian.given_name || kooptian.email}.</p>
      <KtLinkButton href={"/invoice"} variant={"contained"} color={"secondary"}>
        Invoices
      </KtLinkButton>
    </p>
  )
}

const SignedInElement: React.FunctionComponent = () => {
  const { data, error, loading } = useIntegrationStream()
  const isAdult = !!data?.state?.succeeded_ever
  return (
    <span>
      {!loading && !error && (isAdult ? <ViewKooptianAdult /> : <ViewKooptianGreen />)}
      {error && (
        <ErrorText error={error} errorKey={"landing-page-failed"}>
          {JSON.stringify(error)}
        </ErrorText>
      )}
    </span>
  )
}

const SignedOutElement: React.FunctionComponent = () => {
  return (
    <span>
      <Logo />

      <p className={stylez.spacer} />

      <p className={styles.description}>Accounting and invoicing for Hostfully.</p>

      <p className={styles.description}>Save hours of time, every week.</p>

      <p className={styles.description}>
        <SignInLink /> to get started.
      </p>
    </span>
  )
}

export default Home
