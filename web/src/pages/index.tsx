import React, { useEffect, useState } from "react"
import styles from "../styles/Home.module.css"
import { SignInUpLink } from "../component/sign-in-up-out-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import Logo from "../component/logo"
import WhenReady from "../component/when-ready"
import { Divider, Fade, Grid, Theme, Typography } from "@mui/material"
import { useLoadingRouterWithLoadingKey } from "../lib/route/loading-router"
import Gv from "../component/grid/gv"
import Gh from "../component/grid/gh"
import { joinTheTruthy } from "../lib/text/text"
import VisibilitySensor from "react-visibility-sensor"

import makeStyles from "@mui/styles/makeStyles"
import { useIsCramped } from "../lib/screen"
import { useRouter } from "next/router"
import { Onboarded } from "../lib/onboard/onboarded"
import gql from "graphql-tag"
import { InitLandingImportStateQuery } from "../generated/graphql"
import { useStream } from "../lib/data/data-ops"
import { KtgResult } from "../lib/ktg/ktg"
import { Routes } from "../lib/route/route"
import { Env } from "../lib/env/env"
import { PricingTable } from "../component/pricing-table"

const useStyles = makeStyles((theme: Theme) => ({
  primaryText: {
    color: theme.palette.primary.main,
  },
  lightGrayText: {
    color: "rgba(0, 0, 0, 0.5)",
  },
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
    background: `linear-gradient(180deg, rgba(250, 245, 240, 0) 0%, rgba(250, 245, 240, 0) 70%, ${theme.palette.background.default} 100%)`,
  },
  spacerMid: {
    background: `linear-gradient(180deg, ${theme.palette.background.default} 0%, rgba(250, 245, 240, 0) 30%, rgba(250, 245, 240, 0) 70%, ${theme.palette.background.default} 100%)`,
  },
  spacerBottom: {
    background: `linear-gradient(180deg, ${theme.palette.background.default} 0%, rgba(250, 245, 240, 0) 30%)`,
  },
  backgroundSecondary: {
    background: theme.palette.secondary.light,
  },
  noOverflowX: {
    overflowX: "hidden",
  },
}))

const INIT_LANDING_IMPORT_STATE = gql`
  query InitLandingImportState($username: String!) {
    import_request(where: { kooptian: { username: { _eq: $username } } }) {
      id
      ever_succeeded
      most_recent_terminated
    }
  }
`

const STREAM_LANDING_IMPORT_STATE = gql`
  subscription StreamLandingImportState($username: String!) {
    import_request(where: { kooptian: { username: { _eq: $username } } }) {
      id
      ever_succeeded
      most_recent_terminated
    }
  }
`

const useLandingImportStream = (): KtgResult<
  { id: string; ever_succeeded: boolean; most_recent_terminated: boolean } | undefined
> => {
  return useStream<
    InitLandingImportStateQuery,
    { id: string; ever_succeeded: boolean; most_recent_terminated: boolean } | undefined
  >(
    "landing_import_state",
    INIT_LANDING_IMPORT_STATE,
    STREAM_LANDING_IMPORT_STATE,
    {
      reify: (data) => {
        return data.import_request.first()
      },
    },
    undefined
  )
}

const Home = (): JSX.Element => (
  <Layout restricted={false}>
    <HomeElement />
  </Layout>
)

const HomeElement = (): JSX.Element => {
  const classes = useStyles()
  const { kooptian } = useAuth()
  const [didUpdateBody, setDidUpdateBody] = useState(false)
  useEffect(() => {
    if (didUpdateBody) {
      return
    }
    if (!Env.browser) {
      return
    }
    setDidUpdateBody(true)
    document.body.className = kooptian ? "" : classes.noOverflowX
  }, [kooptian, didUpdateBody])
  const [flickered, setFlickered] = useState(false)
  useEffect(() => {
    if (flickered) {
      return
    }
    setFlickered(true)
  }, [flickered])
  // the absolutely heinous "flickered" hack is to force a redraw when the landing page first loads.
  // for reasons I have been unable to determine, if the landing page thinks it's cramped when it
  // first loads, it gets stuck that way - despite logging to the contrary! So, a redraw issue?
  return kooptian ? (
    <SignedInElement />
  ) : !flickered ? (
    <SignedOutElement />
  ) : (
    <span>
      <SignedOutElement />
    </span>
  )
}

const SignedInElement: React.FunctionComponent = () => {
  const { data: importState, error, loading } = useLandingImportStream()
  const router = useLoadingRouterWithLoadingKey("from-landing-page-to-default-page")
  const routerNext = useRouter()
  const { auth } = useAuth()
  useEffect(() => {
    if (error || loading) {
      return
    }
    if (importState?.ever_succeeded || Onboarded.getHint() === "onboarded") {
      if (
        routerNext.pathname.startsWith("/onboard") ||
        routerNext.pathname === "/" ||
        routerNext.pathname === ""
      ) {
        const destination = auth.getSignedInDestination() || "/dashboard"
        console.log(`index.tsx (SignedInElement): navigating to ${destination}`)
        Routes.go(routerNext, destination, "non-click")
          .then(() => {
            console.log("index.tsx (SignedInElement): went from landing page to dashboard")
          })
          .catch(() => {
            console.error(
              "index.tsx (SignedInElement): failed to go from landing page to dashboard"
            )
          })
      }
    } else {
      if (importState?.id && !importState.ever_succeeded && !importState.most_recent_terminated) {
        router.goToRoute("/onboard/await", "non-click")
        return
      }
      if (importState?.id && importState.ever_succeeded) {
        router.goToRoute("/onboard/success", "non-click")
        return
      }
      router.goToRoute("/onboard/start", "non-click")
      return
    }
  }, [importState, error, loading])
  return (
    <WhenReady error={error} loading={true}>
      <span />
    </WhenReady>
  )
}

const SignedOutElement: React.FunctionComponent = () => {
  const classes = useStyles()
  const auth = useAuth()
  const [loading, setLoading] = useState(false)
  const [isBrandScreenshotVisible, setIsBrandScreenshotVisible] = useState(false)
  const cramped = useIsCramped()
  useEffect(() => {
    setLoading(auth.loading)
  }, [auth.loading])
  const [showBookingsForAnyDateRange, setShowBookingsForAnyDateRange] = useState(false)
  const [showScrollForMore, setShowScrollForMore] = useState(false)
  const [didShowScrollForMore, setDidShowScrollForMore] = useState(false)
  const descriptionClass = cramped ? styles.descriptionCramped : styles.description
  useEffect(() => {
    if (didShowScrollForMore || showScrollForMore) {
      return
    }
    const t = setTimeout(() => {
      console.log("showing")
      setDidShowScrollForMore(true)
      setShowScrollForMore(true)
    }, 1000)
    return () => {
      clearTimeout(t)
    }
  }, [showScrollForMore, didShowScrollForMore])
  useEffect(() => {
    if (!showScrollForMore) {
      return
    }
    const t = setTimeout(() => {
      console.log("hiding")
      setShowScrollForMore(false)
    }, 9000)
    return () => {
      clearTimeout(t)
    }
  }, [showScrollForMore])

  return (
    <div>
      {!cramped && (
        <span className={joinTheTruthy([styles.ribbon, classes.ribbon])}>
          <span style={{ width: "200px" }}>Now Available</span>
        </span>
      )}
      <Grid
        container
        direction={"column"}
        alignContent={"flex-start"}
        alignItems={"center"}
        justifyContent={"flex-start"}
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
        <div style={{ minWidth: cramped ? "150px" : "400px", padding: 0 }}>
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
                <div className={styles.spacer} style={{ width: cramped ? "200px" : "400px" }}>
                  <div style={{ height: "14px" }}>&nbsp;</div>
                  <Divider />
                </div>
              </Gh>
              <Gv>
                <div
                  style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
                  className={descriptionClass}
                >
                  Invoicing for short-term rentals with Hostfully.
                </div>

                <div
                  style={{ marginBlockStart: "0", marginBlockEnd: "0" }}
                  className={descriptionClass}
                >
                  Time is precious • Save yours
                </div>
                <Fade in={!loading && !auth.kooptian}>
                  {/* add this span tag as it may fix the Material UI 5.x bug, scrollTop undefined */}
                  <span>
                    <Gh>
                      <div
                        style={{ marginBlockStart: "1em", marginBlockEnd: "1em" }}
                        className={descriptionClass}
                      >
                        <Gh>
                          <SignInUpLink up /> or <SignInUpLink in />
                        </Gh>
                      </div>
                    </Gh>
                  </span>
                </Fade>
              </Gv>
            </div>
            <div style={{ height: "2.5em" }} />
            <Gh>
              <div className={classes.lightGrayText} style={{}}>
                <Fade in={showScrollForMore} timeout={2500}>
                  <span>
                    <Gh squish>
                      <Typography variant={"button"}>Scroll for more</Typography>
                    </Gh>
                  </span>
                </Fade>
              </div>
            </Gh>
            <div style={{ height: "3em" }} />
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
              style={{ minWidth: cramped ? "150px" : "450px", width: "60%", maxWidth: "900px" }}
            />
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={descriptionClass}
          >
            {cramped
              ? "Auto-create invoices from your bookings."
              : "Create invoices based on your bookings, automatically."}
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={descriptionClass}
          >
            Generate financial reports <b className={classes.primaryText}>simply</b> and{" "}
            <b className={classes.primaryText}>easily</b>.
          </div>
        </div>
        <div className={classes.spacerMid} style={{ height: "28vh", width: "100%" }} />
        <div
          className={classes.backgroundMain}
          style={{ width: "100%", paddingTop: "5vh", paddingBottom: "0" }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ position: "absolute", height: "450px", width: "385px" }} />
            <VisibilitySensor
              onChange={(v) => {
                if (!isBrandScreenshotVisible) {
                  setIsBrandScreenshotVisible(v)
                }
              }}
            >
              <img
                src={"branding-demo-clipped.png"}
                alt={"branding example"}
                style={{
                  minWidth: cramped ? "150px" : "450px",
                  width: "60%",
                  maxWidth: "450px",
                  boxShadow:
                    "-0.5rem -0.5rem 0.9375rem #fff, 0.5rem 0.125rem 0.9375rem hsl(0deg 0% 69% / 60%)",
                  transition: "opacity 500ms linear",
                  opacity: isBrandScreenshotVisible ? 1 : 0.25,
                }}
              />
            </VisibilitySensor>
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={descriptionClass}
          >
            Brand your invoices for PDF download.
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={descriptionClass}
          >
            Send out emails right from the app.
          </div>
          <div
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={descriptionClass}
          >
            Eliminate manual error.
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
              style={{ minWidth: cramped ? "150px" : "450px", width: "60%", maxWidth: "900px" }}
            />
          </div>
          <div
            style={{
              marginBlockStart: "0.87em",
              marginBlockEnd: "1em",
            }}
            className={descriptionClass}
          >
            {cramped
              ? "Generate invoices for any date range."
              : "Generate all invoices at once for any date range."}
          </div>
          <VisibilitySensor
            onChange={(isVisible) => {
              if (!showBookingsForAnyDateRange) {
                setShowBookingsForAnyDateRange(isVisible)
              }
            }}
          >
            <div
              style={{
                marginBlockStart: "0.87em",
                marginBlockEnd: "1em",
                transition: "opacity 1000ms",
                transitionDelay: "350ms",
                opacity: showBookingsForAnyDateRange ? 1 : 0,
              }}
              className={descriptionClass}
            >
              <Gh>Need something very specific?</Gh>
            </div>
          </VisibilitySensor>
          <div
            style={{
              marginBlockStart: "0.87em",
              marginBlockEnd: "1em",
              transition: "opacity 1000ms",
              transitionDelay: "1850ms",
              opacity: showBookingsForAnyDateRange ? 1 : 0,
            }}
            className={descriptionClass}
          >
            <Gh>
              {cramped
                ? "We can tailor the app accordingly."
                : "We can do the configuration so you don't have to."}
            </Gh>
          </div>
        </div>
        <div className={classes.spacerMid} style={{ height: "28vh", width: "100%" }} />
        <div
          className={classes.backgroundMain}
          style={{ width: "100%", paddingTop: "5vh", paddingBottom: "0" }}
        >
          <PricingTable />
          <div
            style={{
              marginBlockStart: "0.87em",
              marginBlockEnd: "1em",
              transition: "opacity 1000ms",
              transitionDelay: "2250ms",
              opacity: showBookingsForAnyDateRange ? 1 : 0,
            }}
            className={descriptionClass}
          >
            <Gv>
              <p />
            </Gv>
            <Gh>
              <SignInUpLink up /> or <SignInUpLink in />
            </Gh>
          </div>
        </div>
        <div
          className={classes.spacerBottom}
          style={{ height: cramped ? "35vh" : "20vh", width: "100%" }}
        />
      </Grid>
    </div>
  )
}

export default Home
