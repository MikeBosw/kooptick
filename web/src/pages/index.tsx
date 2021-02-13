import React, { useEffect, useState } from "react"
import styles from "../styles/Home.module.css"
import { SignInUpLink } from "../component/sign-in-up-out-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import Logo from "../component/logo"
import { useImportStream } from "../lib/data/integration-ops"
import WhenReady from "../component/when-ready"
import { Divider, Fade, Grid, Theme } from "@material-ui/core"
import { useLoadingRouterWithLoadingKey } from "../lib/route/loading-router"
import Gv from "../component/grid/gv"
import Gh from "../component/grid/gh"
import { joinTheTruthy } from "../lib/text/text"
import ReactVisibilitySensor from "react-visibility-sensor"

import { makeStyles } from "@material-ui/core/styles"
import { DateRangePicker } from "react-dates"
import moment, { Moment } from "moment"

const useStyles = makeStyles((theme: Theme) => ({
  ribbon: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.getContrastText(theme.palette.primary.main),
  },
  backgroundDark: {
    background: "rgba(250, 245, 240, 1)",
  },
  backgroundMain: {
    background: theme.palette.background.default,
  },
  spacer: {
    background: `linear-gradient(180deg, transparent 0%, transparent 70%, ${theme.palette.background.default} 100%)`,
  },
  spacerMid: {
    background: `linear-gradient(180deg, ${theme.palette.background.default} 0%, transparent 30%, transparent 70%, ${theme.palette.background.default} 100%)`,
  },
  spacerBottom: {
    background: `linear-gradient(180deg, ${theme.palette.background.default} 0%, transparent 30%)`,
  },
  backgroundSecondary: {
    background: theme.palette.secondary.light,
  },
  noOverflowX: {
    overflowX: "hidden",
  },
}))

function Home(): JSX.Element {
  return (
    <Layout restricted={false}>
      <HomeElement />
    </Layout>
  )
}

const HomeElement = (): JSX.Element => {
  const classes = useStyles()
  const { kooptian } = useAuth()
  const [didUpdateBody, setDidUpdateBody] = useState(false)
  useEffect(() => {
    if (didUpdateBody) {
      return
    }
    if (!process.browser) {
      return
    }
    setDidUpdateBody(true)
    document.body.className = kooptian ? "" : classes.noOverflowX
  }, [kooptian, didUpdateBody])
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

const DateRangeDemo: React.FunctionComponent = () => {
  const initialVisibleMonth: () => Moment = () => moment().subtract(1, "month")
  const startDate = initialVisibleMonth().set("date", 1)
  const endDate = initialVisibleMonth().add(1, "month").set("date", 1).subtract(1, "day")

  return (
    <Gh>
      <Gv>
        <div style={{ height: "45vh" }} />
        <div style={{ pointerEvents: "none" }}>
          <DateRangePicker
            initialVisibleMonth={initialVisibleMonth}
            startDate={startDate}
            endDate={endDate}
            startDateId={"demo-date-range-start"}
            endDateId={"demo-date-range-end"}
            numberOfMonths={1}
            onDatesChange={() => undefined}
            onFocusChange={() => undefined}
            focusedInput={"endDate"}
            isOutsideRange={() => false}
            openDirection={"up"}
            readOnly
            disabled
            keepOpenOnDateSelect
          />
        </div>
      </Gv>
    </Gh>
  )
}

const SignedOutElement: React.FunctionComponent = () => {
  const classes = useStyles()
  const auth = useAuth()
  const [loading, setLoading] = useState(false)
  const [isBrandScreenshotVisible, setIsBatchScreenshotVisible] = useState(false)
  useEffect(() => {
    setLoading(auth.loading)
  }, [auth.loading])

  return (
    <div>
      <span className={joinTheTruthy([styles.ribbon, classes.ribbon])}>
        <span style={{ width: "200px" }}>Now in Beta</span>
      </span>
      <Grid
        container
        direction={"column"}
        alignContent={"flex-start"}
        alignItems={"center"}
        justify={"flex-start"}
        className={classes.backgroundDark}
        style={{}}
      >
        <span
          className={classes.backgroundSecondary}
          style={{
            width: "100%",
            height: "0px",
          }}
        >
          &nbsp;
        </span>
        <div style={{ minWidth: "400px", padding: 0 }}>
          <div className={classes.spacer} style={{ height: "calc(35vh - 100px)" }} />
          <div
            className={classes.backgroundMain}
            style={{
              width: "100vw",
              paddingTop: "4vh",
              paddingBottom: "1vh",
              paddingLeft: 0,
              paddingRight: 0,
            }}
          >
            <Logo landing />
            <div style={{ maxWidth: "calc(100vw - 4px)" }}>
              <Gh>
                <div className={styles.spacer} style={{ width: "400px" }}>
                  <div style={{ height: "14px" }}>&nbsp;</div>
                  <Divider />
                </div>
              </Gh>
              <Gv>
                <div
                  style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
                  className={styles.description}
                >
                  Invoicing for Airbnb with Hostfully.
                </div>

                <div
                  style={{ marginBlockStart: "0", marginBlockEnd: "0" }}
                  className={styles.description}
                >
                  Time is money. Save yours.
                </div>

                <Fade in={!loading && !auth.kooptian}>
                  <Gh>
                    <div
                      style={{ marginBlockStart: "1em", marginBlockEnd: "1em" }}
                      className={styles.description}
                    >
                      <SignInUpLink up /> or <SignInUpLink in />
                    </div>
                  </Gh>
                </Fade>
              </Gv>
            </div>
          </div>
        </div>
        <div className={classes.spacerMid} style={{ height: "28vh", width: "100%" }} />
        <div
          className={classes.backgroundMain}
          style={{ width: "100%", paddingTop: "5vh", paddingBottom: "0" }}
        >
          <div style={{ textAlign: "center" }}>
            <img
              src={"kt-demo-example.png"}
              alt={"invoice editor example"}
              style={{ minWidth: "450px", width: "60%", maxWidth: "900px" }}
            />
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={styles.description}
          >
            Compute invoice amounts automatically.
          </div>
        </div>
        <div className={classes.spacerMid} style={{ height: "28vh", width: "100%" }} />
        <div
          className={classes.backgroundMain}
          style={{ width: "100%", paddingTop: "5vh", paddingBottom: "0" }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ position: "absolute", height: "450px", width: "385px" }} />
            <ReactVisibilitySensor
              onChange={(v) => {
                setIsBatchScreenshotVisible(v)
              }}
            >
              <img
                src={"branding-demo-clipped.png"}
                alt={"branding example"}
                style={{
                  minWidth: "450px",
                  width: "450px",
                  maxWidth: "450px",
                  boxShadow:
                    "-0.5rem -0.5rem 0.9375rem #fff, 0.5rem 0.125rem 0.9375rem hsl(0deg 0% 69% / 60%)",
                  transition: "opacity 500ms linear",
                  opacity: isBrandScreenshotVisible ? 1 : 0.25,
                }}
              />
            </ReactVisibilitySensor>
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={styles.description}
          >
            Brand your invoices for PDF download.
          </div>
        </div>
        <div className={classes.spacerMid} style={{ height: "28vh", width: "100%" }} />
        <div
          className={classes.backgroundMain}
          style={{ width: "100%", paddingTop: "5vh", paddingBottom: "0" }}
        >
          <div style={{ textAlign: "center" }}>
            <img
              src={"/kt-create-batch.png"}
              alt={"batch invoice image"}
              style={{ minWidth: "450px", width: "60%", maxWidth: "900px" }}
            />
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={styles.description}
          >
            Create multiple invoices at once.
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={styles.description}
          >
            Include bookings for any date range.
          </div>
        </div>
        <div className={classes.spacerBottom} style={{ height: "12vh", width: "100%" }} />
      </Grid>
    </div>
  )
}

export default Home
