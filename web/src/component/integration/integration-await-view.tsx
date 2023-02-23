import React, { useEffect, useState } from "react"
import { useRouter } from "next/router"
import { useImportSummaryStream } from "../../lib/data/integration-ops"
import {
  Card,
  CardContent,
  CardHeader,
  Grid,
  LinearProgress,
  Theme,
  Typography,
} from "@material-ui/core"
import { KtLink } from "../kt-link"
import { HELP } from "../../lib/alerts/help"
import { makeStyles } from "@material-ui/core/styles"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { useCreateKooptianPrefsIfAbsent } from "../../lib/data/kooptian-ops"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { Routes } from "../../lib/route/route"

const useStyles = makeStyles((theme: Theme) => ({
  errorMessage: {
    color: theme.palette.error.main,
  },
  hidden: {
    visibility: "hidden",
  },
  awaitContainer: {
    width: theme.spacing() * 60,
  },
}))

export const IntegrationAwaitView: React.FunctionComponent<{ beganImport: boolean }> = ({
  beganImport,
}) => {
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
  const terminated = !!data?.import && !!data?.import.state.most_recent_terminated
  const apiKeyDenied = terminated && !data?.import?.state.most_recent_summary?.gotAgency
  const failed = apiKeyDenied
  const success =
    data?.import?.state.ever_succeeded &&
    !!defaultValuationBooking &&
    !!defaultValuationDisbursement &&
    !!defaultValuationChargeback
  useEffect(() => {
    if (!success) {
      return
    }
    const timeout = setTimeout(() => Routes.go(router, "/onboard/verify", "non-click").then(), 750)
    return () => clearTimeout(timeout)
  }, [success])

  let status: string
  if (loading) {
    status = "Checking import status..."
  } else if (unstarted) {
    status = ""
  } else if (apiKeyDenied) {
    status = "This API key does not appear to work."
  } else if (success) {
    status = "Import complete!"
  } else if (data?.import?.state.most_recent_summary?.gotAgency === undefined) {
    status = "Verifying API key..."
  } else {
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

    if (summary?.propertiesToFetch || summary?.bookingsToCreate) {
      const { bookingsToCreate, propertiesFetched, propertiesToFetch } = summary
      if (!propertiesToFetch) {
        status = "Looking up properties..."
      } else if (propertiesFetched < propertiesToFetch) {
        const realtiesWithOwner = summary.propertiesWithOwner || 0
        const realtiesWithBlob = summary.propertiesWithBlob || 0
        if (realtiesWithOwner < propertiesToFetch) {
          status = `Loaded owners for ${realtiesWithOwner} out of ${propertiesToFetch} properties...`
        } else if (realtiesWithBlob < propertiesToFetch) {
          status = `Loaded addresses for ${realtiesWithBlob} out of ${propertiesToFetch} properties...`
        } else {
          const realtiesWithLeads = summary.propertiesWithBookingDates || 0
          const realtiesWithOrders = summary.propertiesWithBookingDollars || 0
          if (propertiesFetched === 0 && realtiesWithLeads < propertiesToFetch) {
            status = `Loaded booking dates for ${realtiesWithLeads} out of ${propertiesToFetch} active properties...`
          } else if (propertiesFetched === 0 && realtiesWithOrders < propertiesToFetch) {
            status = `Loaded booking payments for ${realtiesWithOrders} out of ${propertiesToFetch} properties...`
          } else {
            status = `Loaded booking payments for ${propertiesFetched} out of ${propertiesToFetch} properties...`
          }
        }
      } else if (bookingsToCreate) {
        if (data?.import?.bookingCount) {
          status = `Created ${data?.import?.bookingCount} out of ${bookingsToCreate} bookings...`
        } else {
          status = `Preparing to create ${bookingsToCreate} bookings...`
        }
      } else {
        status = "Preparing to create bookings"
      }
    } else {
      status = "Beginning import..."
    }
  }
  if (typeof window !== "undefined") {
    (window as unknown as { blobFromHostfully: unknown }).blobFromHostfully = data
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
            <Typography className={failed ? classes.errorMessage : ""}>
              {failed ? status : "This can take a few minutes if you have many properties."}
            </Typography>
            <p />
            <Typography>
              Fear not: if you close this tab, the import will still progress.
            </Typography>
            <p />
            <span className={failed ? "" : classes.hidden}>
              <Typography>
                Do you want to <KtLink href={"/onboard/start"}>try again</KtLink>?
              </Typography>
            </span>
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
                  {failed ? <span>For help, contact {HELP}.</span> : status}
                </Typography>
              </Gh>
            </Gv>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
