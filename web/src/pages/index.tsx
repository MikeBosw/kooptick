import React from "react"
import styles from "../styles/Home.module.css"
import { SignInLink, SignOutLink } from "../component/sign-in-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import { AuthLoadingScreen } from "../component/auth-loading-screen"
import Kooptian from "../entity/kooptian"

function Home(): JSX.Element {
  return (
    <Layout>
      <HomeElement />
    </Layout>
  )
}

const HomeElement = (): JSX.Element => {
  const { kooptian, pending } = useAuth()
  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>
          <span className={styles.fun}>
            <span className={styles.ktblue}>Koop</span>
            <span className={styles.ktpink}>tick</span>
          </span>
        </h1>
        <p className={styles.spacer} />
        {kooptian ? <SignedInElement kooptian={kooptian} /> : <SignedOutElement />}
      </main>
      <AuthLoadingScreen title={""} loading={pending} />
      <footer className={styles.footer}>
        An intuitive app for simplifying property management.
      </footer>
    </div>
  )
}

const SignedInElement: React.FunctionComponent<{ kooptian: Kooptian }> = ({ kooptian }) => {
  return (
    <span>
      <p className={styles.description}>Welcome, {kooptian.given_name || kooptian.email}.</p>
      <p className={styles.description}>
        <SignOutLink />
      </p>
    </span>
  )
}

const SignedOutElement: React.FunctionComponent = () => {
  return (
    <span>
      <p className={styles.description}>Accounting and invoicing for Hostfully.</p>

      <p className={styles.description}>Save hours of time, every week.</p>

      <p className={styles.description}>
        <SignInLink /> to get started.
      </p>
    </span>
  )
}

export default Home
