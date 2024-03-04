import React, { useEffect, useState } from "react"
import { useRouter } from "next/router"
import { useImportSummaryStream } from "../../lib/data/integration-ops"
import {
  Card,
  CardContent,
  CardHeader,
  Collapse,
  Divider,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  Theme,
  Typography,
} from "@mui/material"
import { KtLink } from "../kt-link"
import { HELP } from "../../lib/alerts/help"
import makeStyles from "@mui/styles/makeStyles"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { useCreateKooptianPrefsIfAbsent } from "../../lib/data/kooptian-ops"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { Routes } from "../../lib/route/route"
import { CheckCircleSharp, DoubleArrowSharp, RadioButtonUncheckedSharp } from "@mui/icons-material"
import { useTheme } from "@mui/styles"

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const FAKE_SUMMARY = {
  bookingsToCreate: 0,
  gotAgency: true,
  ownersLoaded: 0,
  propertiesFetched: 0,
  propertiesFullyImported: 0,
  propertiesToFetch: 0,
  propertiesWithBlob: 0,
  propertiesWithBookingDates: 0,
  propertiesWithBookingDollars: 0,
  propertiesWithFailedBookings: 0,
  propertiesWithOwner: 0,
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const FAKE_IMPORT_STATE = {
  __typename: "import_request",
  created_ts: "2023-05-18T08:17:36.317066+00:00",
  ever_succeeded: false,
  id: "1c7b0aca-5cb2-4c27-a228-c5277fa03bd2",
  import_refresh_request: null,
  most_recent_succeeded: false,
  most_recent_summary: {
    bookingsToCreate: 0,
    gotAgency: true,
    ownersLoaded: 0,
    propertiesFetched: 0,
    propertiesFullyImported: 0,
    propertiesToFetch: 0,
    propertiesWithBlob: 0,
    propertiesWithBookingDates: 0,
    propertiesWithBookingDollars: 0,
    propertiesWithFailedBookings: 0,
    propertiesWithOwner: 0,
  },
  most_recent_terminated: true,
  past_failures: {
    failures: ["You have no properties enabled."],
  },
}

const useStyles = makeStyles((theme: Theme) => ({
  warning: {
    color: theme.palette.warning.dark,
  },
  errorMessage: {
    color: theme.palette.error.main,
  },
  hidden: {
    visibility: "hidden",
  },
  awaitContainer: {
    width: theme.spacing(60),
  },
}))

const ImportPhaseListItem: React.FunctionComponent<{
  beginsAt: number
  current: number
  children: string
}> = ({ beginsAt, current, children }) => {
  const theme = useTheme()
  return (
    <ListItem>
      <ListItemIcon>
        {current > beginsAt ? (
          <CheckCircleSharp color={"primary"} />
        ) : current == beginsAt ? (
          <DoubleArrowSharp color={"secondary"} />
        ) : (
          <RadioButtonUncheckedSharp />
        )}
      </ListItemIcon>
      <Typography
        color={
          current < beginsAt
            ? theme.palette.grey.A700
            : current > beginsAt
              ? "primary"
              : "secondary"
        }
      >
        {children}
      </Typography>
    </ListItem>
  )
}

const ProgressLineItems: React.FC<{ phase: number }> = ({ phase }) => (
  <span>
    <Typography variant={"h6"}>Current Status</Typography>
    {/* display a list of items with icons numbered from 1 to 5 using material UI*/}
    <List component="nav" aria-label="main mailbox folders">
      <ImportPhaseListItem beginsAt={1} current={phase}>
        Import of owners
      </ImportPhaseListItem>
      <ImportPhaseListItem beginsAt={2} current={phase}>
        Import of property listings
      </ImportPhaseListItem>
      <ImportPhaseListItem beginsAt={3} current={phase}>
        Import of booking dates for each property
      </ImportPhaseListItem>
      <ImportPhaseListItem beginsAt={4} current={phase}>
        Import of revenue and expenses for each booking
      </ImportPhaseListItem>
      <ImportPhaseListItem beginsAt={5} current={phase}>
        Creation of bookings in Kooptick
      </ImportPhaseListItem>
    </List>
  </span>
)

export const IntegrationAwaitView: React.FunctionComponent<{
  beganImport: boolean
  embed?: boolean
}> = ({ beganImport, embed }) => {
  const classes = useStyles()
  const router = useRouter()
  const { data, loading } = useImportSummaryStream()
  const [initializedPrefs, setInitializedPrefs] = useState(false)
  const createKooptianPrefsIfAbsent = useCreateKooptianPrefsIfAbsent()
  const valuationStore = useValuationStore()
  const { data: defaultValuationBooking } = valuationStore.getOrCreateBookingDefault()
  const {
    data: defaultValuationDisbursement,
    error: disbursementError,
    loading: disbursementLoading,
  } = valuationStore.getOrCreateDisbursementDefault()
  const {
    data: defaultValuationChargeback,
    error: chargebackError,
    loading: chargebackLoading,
  } = valuationStore.getOrCreateChargebackDefault()
  useEffect(() => {
    if (embed) {
      return
    }
    if (disbursementLoading) {
      return
    }
    if (chargebackLoading) {
      return
    }
  }, [
    defaultValuationDisbursement,
    defaultValuationChargeback,
    disbursementError,
    chargebackError,
    disbursementLoading,
    chargebackLoading,
  ])
  const { alerter } = useAlerts()
  useEffect(() => {
    if (embed) {
      return
    }
    if (initializedPrefs) {
      return
    }
    setInitializedPrefs(true)
    createKooptianPrefsIfAbsent()
      .catch((e) => {
        console.error(e)
        alerter.tellKooptian("An error occurred.\nPlease contact help@kooptick.com.")
      })
      .finally(() => setInitializedPrefs(false))
  })

  if (disbursementError) {
    console.log("failed to create disbursement valuation:", disbursementError)
  }
  if (chargebackError) {
    console.log("failed to create disbursement valuation:", chargebackError)
  }
  const unstarted = !loading && !data?.import && !beganImport
  const importState = data?.import?.state
  const bookingCount = data?.import?.bookingCount
  const summary = data?.import?.state.most_recent_summary as
    | {
        ownersLoaded?: number
        bookingsToCreate?: number
        propertiesFetched: number
        propertiesToFetch?: number
        propertiesWithOwner?: number
        propertiesWithBlob?: number
        propertiesWithBookingDates?: number
        propertiesWithBookingDollars?: number
        gotAgency?: boolean
      }
    | undefined
    | null
  const global = window as unknown as {
    importState: typeof importState
    bookingCount: typeof bookingCount
    summary: typeof summary
  }
  global.importState = importState
  global.bookingCount = bookingCount
  global.summary = summary
  const terminated =
    !!importState?.most_recent_terminated &&
    (!data?.import?.state?.import_refresh_request ||
      !!data?.import?.state?.import_refresh_request?.when_acknowledged)
  const failed =
    terminated &&
    (!importState?.most_recent_succeeded || !data?.import?.state.most_recent_summary?.gotAgency)
  const failures = importState?.past_failures?.failures
  const noProperties =
    failed && failures && `${failures[failures.length - 1]}`.indexOf("no properties") >= 0
  const apiKeyDenied = terminated && !importState?.most_recent_summary?.gotAgency && !noProperties
  const success =
    importState?.ever_succeeded &&
    !!defaultValuationBooking &&
    !!defaultValuationDisbursement &&
    !!defaultValuationChargeback
  useEffect(() => {
    if (embed) {
      return
    }
    if (!success) {
      return
    }
    const timeout = setTimeout(() => Routes.go(router, "/onboard/verify", "non-click").then(), 750)
    return () => clearTimeout(timeout)
  }, [success])
  useEffect(() => {
    console.log("import summary:", summary)
  }, [summary])

  let phase = -1
  let status: string
  if (loading) {
    status = "Checking import status..."
  } else if (unstarted) {
    status = ""
  } else if (apiKeyDenied) {
    status = "This API key does not appear to work."
  } else if (success && !embed) {
    status = "Import complete!"
  } else if (importState?.most_recent_summary?.gotAgency === undefined) {
    status = "Verifying API key..."
  } else {
    if (summary?.propertiesToFetch || summary?.bookingsToCreate) {
      const { bookingsToCreate, propertiesFetched, propertiesToFetch } = summary
      if (!propertiesToFetch) {
        phase = 1
        status = "Looking up properties and owners..."
      } else if (propertiesFetched < propertiesToFetch) {
        const realtiesWithOwner = summary.propertiesWithOwner || 0
        const realtiesWithBlob = summary.propertiesWithBlob || 0
        if (realtiesWithOwner < propertiesToFetch) {
          phase = 1
          status = `Loaded owners for ${realtiesWithOwner} out of ${propertiesToFetch} properties...`
        } else if (realtiesWithBlob < propertiesToFetch) {
          phase = 2
          status = `Loaded addresses for ${realtiesWithBlob} out of ${propertiesToFetch} properties...`
        } else {
          const realtiesWithLeads = summary.propertiesWithBookingDates || 0
          const realtiesWithOrders = summary.propertiesWithBookingDollars || 0
          if (propertiesFetched === 0 && realtiesWithLeads === 0) {
            phase = 2
            status = `Found ${propertiesToFetch} active properties...`
          } else if (propertiesFetched === 0 && realtiesWithLeads < propertiesToFetch) {
            phase = 3
            status = `Loaded booking dates for ${realtiesWithLeads} out of ${propertiesToFetch} active properties...`
          } else if (propertiesFetched === 0 && realtiesWithOrders < propertiesToFetch) {
            phase = 4
            status = `Loaded booking numbers for ${realtiesWithOrders} out of ${propertiesToFetch} properties...`
          } else {
            phase = 4
            status = `Loaded booking numbers for ${propertiesFetched} out of ${propertiesToFetch} properties...`
          }
        }
      } else if (bookingsToCreate) {
        if (bookingCount) {
          phase = 5
          status = `Created ${bookingCount} out of ${bookingsToCreate} bookings...`
        } else {
          phase = 5
          status = `Preparing to create ${bookingsToCreate} bookings...`
        }
      } else {
        phase = 5
        status = "Preparing to create bookings"
      }
    } else {
      if (failed) {
        if (failures?.length) {
          if (noProperties) {
            status = "To proceed, please enable Kooptick for one or more properties."
          } else {
            status = `${failures[failures.length - 1]}`
          }
        } else {
          status = "Import failed."
        }
      } else {
        status = "Beginning import..."
      }
      phase = 1
    }
  }
  if (typeof window !== "undefined") {
    (window as unknown as { blobFromHostfully: unknown }).blobFromHostfully = data
  }
  if (embed) {
    return (
      <Gv>
        {status}
        <ProgressLineItems phase={phase} />
        <LinearProgress
          className={failed || unstarted ? classes.hidden : ""}
          color={"secondary"}
          variant={"indeterminate"}
        />
      </Gv>
    )
  }
  return (
    <Card>
      <CardHeader
        title={`Import ${failed ? "Unsuccessful" : "Progress"}`}
        subheader={"Step 1 out of 3"}
      />
      <CardContent>
        {unstarted ? (
          <div className={classes.awaitContainer}>
            <Typography>
              First, <KtLink href={"/onboard/start"}>import bookings</KtLink> from Hostfully.
            </Typography>
          </div>
        ) : (
          <div className={classes.awaitContainer}>
            <Typography>You requested a Hostfully import.</Typography>
            <p />
            <Collapse in={noProperties}>
              <Gv spacious>
                <Divider />
                <Typography variant={"h6"}>
                  Enabling Kooptick for Properties in Hostfully
                </Typography>
                <Gv squish>
                  <Typography>
                    1. First, enable Kooptick on the{" "}
                    <KtLink
                      href={"https://platform.hostfully.com/app/#/integrations"}
                      newTab={true}
                    >
                      Integrations page
                    </KtLink>{" "}
                    in Hostfully.
                  </Typography>
                  <div style={{ height: "8px" }} />
                  <Gh left>
                    &nbsp; &nbsp;
                    <Typography style={{ color: "rgb(0,0,0,0.6)" }}>
                      Kooptick can be found in the Accounting section.
                    </Typography>
                  </Gh>
                </Gv>
                <Gv squish>
                  <Typography>
                    2. Next, click on the Settings link that appears in Hostfully.
                  </Typography>
                  <div style={{ height: "8px" }} />
                  <div style={{ position: "relative", left: "1.5px" }}>
                    <Typography style={{ color: "rgb(0,0,0,0.6)" }}>
                      &nbsp; &nbsp; Enable the properties you would like Kooptick to import.
                    </Typography>
                  </div>
                  <Gh>
                    <img
                      src={"/hostfully_explanation.jpg"}
                      alt={"Settings screenshot"}
                      style={{ width: "300px" }}
                    />
                  </Gh>
                </Gv>
              </Gv>
            </Collapse>
            <Collapse in={!failed}>
              <Typography>If you close this tab, the import will still make progress.</Typography>
            </Collapse>
            <p />
            <Collapse in={!failed && phase >= 0}>
              <ProgressLineItems phase={phase} />
            </Collapse>
            <Collapse in={failed}>
              {noProperties ? (
                <Typography>
                  3. Finally, <KtLink href={"/onboard/start"}>click here</KtLink> to try the import
                  again.
                </Typography>
              ) : (
                <Typography>
                  Would you like to <KtLink href={"/onboard/start"}>try again</KtLink>?
                </Typography>
              )}
              {noProperties && (
                <Gv spacious>
                  <span />
                  <Divider />
                </Gv>
              )}
            </Collapse>
          </div>
        )}
        <LinearProgress
          className={failed || unstarted ? classes.hidden : ""}
          color={"secondary"}
          variant={success ? "determinate" : "indeterminate"}
          value={success ? 100 : undefined}
        />
        <Grid direction={"column"} container spacing={2}>
          <Grid item>
            <span />
          </Grid>
          <Grid item>
            <Gv>
              <Gh>
                <Typography variant={"body2"}>
                  {failed ? (
                    <span>
                      For help, email {HELP} or book a quick session{" "}
                      <KtLink href={"https://calendly.com/kooptick/onboarding"} newTab>
                        here
                      </KtLink>
                      .
                    </span>
                  ) : (
                    status
                  )}
                </Typography>
              </Gh>
            </Gv>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
