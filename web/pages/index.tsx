import React from "react"
import Head from "next/head"
import styles from "../styles/Home.module.css"

function Home(): JSX.Element {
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

        <p className={styles.description}>
          To get started, <a href={"/sign-up"}>Sign Up</a>.
        </p>
      </main>

      <footer className={styles.footer}>Save hours or days every week.</footer>
    </div>
  )
}

export default Home
