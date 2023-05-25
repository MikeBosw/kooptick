import React, { useEffect, useState } from "react"
import styles from "../styles/Home.module.css"
import { SignInUpLink } from "../component/sign-in-up-out-link"
import Layout from "../component/layout"
import { useAuth } from "../lib/auth/auth-context"
import Logo from "../component/logo"
import WhenReady from "../component/when-ready"
import {
  Card,
  CardContent,
  Divider,
  Fade,
  Grid,
  Table,
  TableBody,
  TableRow,
  Theme,
  Typography,
} from "@mui/material"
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

const useStyles = makeStyles((theme: Theme) => ({
  fadedGrayText: {
    color: "rgb(0,0,0, 0.66)",
  },
  fadedGrayTextLite: {
    color: "rgb(0,0,0, 0.5)",
  },
  transparentPricingBoop: {
    width: theme.spacing(22),
    padding: "5px 6px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    borderRadius: theme.spacing(1),
    border: "1px solid rgb(0, 0, 0, 0.05)",
    background: theme.palette.primary.main,
    color: "white",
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
  >("landing_import_state", INIT_LANDING_IMPORT_STATE, STREAM_LANDING_IMPORT_STATE, (data) => {
    return data.import_request.first()
  })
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
  const descriptionClass = cramped ? styles.descriptionCramped : styles.description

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
                  Time is money • Save yours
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
            Compute invoices based on your bookings, automatically.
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
        </div>
        <div className={classes.spacerMid} style={{ height: "28vh", width: "100%" }} />
        <div
          className={classes.backgroundMain}
          style={{ width: "100%", paddingTop: "5vh", paddingBottom: "0" }}
        >
          <PricingTable />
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
            style={{ marginBlockStart: "0.87em", marginBlockEnd: "1em" }}
            className={descriptionClass}
          >
            Create multiple invoices at once.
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
                transitionDelay: "1000ms",
                opacity: showBookingsForAnyDateRange ? 1 : 0,
              }}
              className={descriptionClass}
            >
              Include bookings for any date range.
            </div>
          </VisibilitySensor>
          <VisibilitySensor>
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
              <Gh>
                Registration is now open: <SignInUpLink up />
              </Gh>
            </div>
          </VisibilitySensor>
        </div>
        <div
          className={classes.spacerBottom}
          style={{ height: cramped ? "35vh" : "20vh", width: "100%" }}
        />
      </Grid>
    </div>
  )
}

const FeatureRow: React.FunctionComponent<{ mode: "a" | "b" }> = ({ mode, children }) => (
  <div
    style={{
      width: "100%",
      padding: "4px",
      letterSpacing: "0.04em",
      background: mode === "a" ? "rgb(0,0,0,0.0625)" : "",
    }}
  >
    <Gh squish>
      <Typography variant={"body2"}>{children}</Typography>
    </Gh>
  </div>
)

const PlanDetails: React.FunctionComponent<{
  name: string
  included: number
  incremental: number
  base: number
}> = ({ name, included, incremental, base }) => {
  const classes = useStyles()
  return (
    <div
      style={{
        width: "18em",
        borderRight: name.toLowerCase() === "starter" ? "solid 1px rgb(0,0,0, 0.1)" : "",
      }}
    >
      <img
        src={`/${name}-img.jpg`}
        alt={name}
        style={{ width: "100%", position: "relative", top: "-1px" }}
      />
      <Gv squish>
        <p />
        <Gh>
          <Typography variant={"h6"}>{name}</Typography>
        </Gh>
        <div style={{ height: "19px" }} />
        <Gv squish>
          <Gh>
            <Typography variant={"body2"} className={classes.fadedGrayText}>
              Pay a flat rate for the first <b>{included}</b> properties.
            </Typography>
          </Gh>
          <div style={{ height: "11px" }} />
          <Gh>
            <Typography variant={"body2"} className={classes.fadedGrayText}>
              Then <b>${incremental}</b> per additional.
            </Typography>
          </Gh>
          <p />
          <p />
          <Gv squish>
            <FeatureRow mode={"a"}>
              <b>${included}</b> Properties
            </FeatureRow>
            <FeatureRow mode={"b"}>
              <b>${incremental}</b> per additional
            </FeatureRow>
            <FeatureRow mode={"a"}>
              <b>Unlimited</b> Bookings
            </FeatureRow>
            <FeatureRow mode={"b"}>
              <b>Unlimited</b> Invoices
            </FeatureRow>
            <FeatureRow mode={"a"}>Onboarding & Support</FeatureRow>
          </Gv>
          <div style={{ height: "20px" }} />
          <Gh>
            <Typography variant={"h6"} className={"foo"}>
              ${base}
            </Typography>
            <Typography variant={"body1"} className={classes.fadedGrayText}>
              &nbsp;/ month
            </Typography>
          </Gh>
          <div style={{ height: "5px" }} />
          <Gh>
            <Typography variant={"body2"} className={classes.fadedGrayTextLite}>
              Cancel anytime.
            </Typography>
          </Gh>
          <div style={{ height: "7px" }} />
          <Gh>
            <Typography variant={"body2"} className={classes.fadedGrayTextLite}>
              Includes free 14-day trial.
            </Typography>
          </Gh>
          <div style={{ height: "15px" }} />
        </Gv>
      </Gv>
    </div>
  )
}

const PricingTable: React.FunctionComponent = () => {
  const classes = useStyles()
  return (
    <Gv>
      <Gh>
        <Card className={classes.transparentPricingBoop}>
          <Gh>
            <Typography variant={"body1"}>Flexible Pricing</Typography>
          </Gh>
        </Card>
      </Gh>
      <p />
      <Gh>
        <Card
          style={{
            width: "36em",
            margin: "1px",
            boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
            borderRadius: "14px",
          }}
          elevation={0}
        >
          <CardContent style={{ padding: 0 }}>
            <Gv>
              <Gh squish>
                <PlanDetails name={"Starter"} included={20} incremental={7} base={99} />
                <PlanDetails name={"Premium"} included={40} incremental={4} base={199} />
              </Gh>
            </Gv>
          </CardContent>
        </Card>
      </Gh>
    </Gv>
  )
}

export default Home
