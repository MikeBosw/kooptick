import React from "react"
import styles from "../styles/Home.module.css"
import { SignInLink, SignOutLink } from "../component/sign-in-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import { AuthLoadingScreen } from "../component/auth-loading-screen"
import { Head } from "next/document"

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
        {!pending && (kooptian ? <SignedInElement /> : <SignedOutElement />)}
      </main>
      <AuthLoadingScreen title={"Loading Kooptick"} loading={pending} />
      <footer className={styles.footer}>
        An intuitive app for simplifying property management.
      </footer>
    </div>
  )
}

const SigningInOverlay: React.FunctionComponent = () => {
  return <span />
}

const SignedInElement: React.FunctionComponent = () => {
  return (
    <span>
      <p className={styles.description}>Welcome, Kooptian.</p>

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
