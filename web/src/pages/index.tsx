import React from "react"
import styles from "../styles/Home.module.css"
import stylez from "../styles/Home.module.css"
import { SignInLink } from "../component/sign-in-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import Kooptian from "../entity/kooptian"
import Logo from "../component/logo"
import { KtLinkButton } from "../component/kt-link"
import { useAsyncFn } from "../lib/react-async"
import { useKtg } from "../lib/ktg/ktg-context"

function Home(): JSX.Element {
  return (
    <Layout restricted={false}>
      <HomeElement />
    </Layout>
  )
}

const HomeElement = (): JSX.Element => {
  const { kooptian } = useAuth()
  return kooptian ? <SignedInElement kooptian={kooptian} /> : <SignedOutElement />
}

const ViewKooptianGreen: React.FunctionComponent = () => (
  <p className={styles.description}>
    <KtLinkButton href={"/invoice"} variant={"contained"} color={"secondary"}>
      Invoices
    </KtLinkButton>
  </p>
)

const ViewKooptianAdult: React.FunctionComponent = () => (
  <p className={styles.description}>
    <KtLinkButton href={"/invoice"} variant={"contained"} color={"secondary"}>
      Invoices
    </KtLinkButton>
  </p>
)

const SignedInElement: React.FunctionComponent<{ kooptian: Kooptian }> = ({ kooptian }) => {
  const ktg = useKtg()

  return (
    <span>
      <p className={styles.description}>Welcome, {kooptian.given_name || kooptian.email}.</p>
      <ViewKooptianAdult />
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
