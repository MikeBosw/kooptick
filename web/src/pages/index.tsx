import React from "react"
import Head from "next/head"
import styles from "../styles/Home.module.css"
import { ThemeProvider } from "@material-ui/styles"
import theme from "../lib/theme"
import KtLink from "../component/kt-link"
import { signIn } from "../lib/auth"

function HomeElement(): JSX.Element {
  return (
    <div className={styles.container}>
      <Head>
        <title>Kooptick</title>
        <link rel="icon" href="/favicon.ico" />
        <link
          href="https://fonts.googleapis.com/css?family=Roboto:300,400,500,700"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css?family=Modak:300,400,500,700"
          rel="stylesheet"
        />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>
          <span className={styles.fun}>
            <span className={styles.ktblue}>Koop</span>
            <span className={styles.ktpink}>tick</span>
          </span>
        </h1>

        <p className={styles.spacer} />

        <p className={styles.description}>Accounting and invoicing for Hostfully.</p>

        <p className={styles.description}>Save hours of time each week.</p>

        <p className={styles.description}>
          <KtLink href={"#"} onClick={(e) => signIn()}>
            Sign Up
          </KtLink>{" "}
          to get started.
        </p>
      </main>

      <footer className={styles.footer}>
        An intuitive app for simplifying property management.
      </footer>
    </div>
  )
}

function Home(): JSX.Element {
  return (
    <ThemeProvider theme={theme}>
      <HomeElement />
    </ThemeProvider>
  )
}

export default Home
