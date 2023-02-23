import React, { useEffect, useState } from "react"
import { useRouter } from "next/router"
import { useHeavyImportStream } from "../../lib/data/integration-ops"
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
    width: theme.spacing() * 50,
  },
}))

export const IntegrationAwaitView: React.FunctionComponent<{ beganImport: boolean }> = ({
  beganImport,
}) => {
  const classes = useStyles()
  const router = useRouter()
  const { data, loading } = useHeavyImportStream()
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
  const blobFromHostfully = data?.import?.state.vendor_import_state?.blob
  const apiKeyDenied =
    terminated && (JSON.stringify(blobFromHostfully) === "{}" || !blobFromHostfully)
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
  } else if (!blobFromHostfully) {
    status = "Verifying API key..."
  } else {
    const summary = data?.import?.state.most_recent_summary as
      | {
          ownersLoaded?: number
          bookingsToCreate?: number
          propertiesFetched: number
          propertiesToFetch?: number
        }
      | undefined
      | null

    if (summary?.propertiesToFetch || summary?.bookingsToCreate) {
      const { bookingsToCreate, propertiesFetched, propertiesToFetch } = summary
      const propertyStates = (blobFromHostfully?.properties || []).filter(
        (p: { blob?: { isActive?: boolean } }) => !!p.blob?.isActive
      )
      if (!propertiesToFetch) {
        status = "Looking up properties..."
      } else if (propertiesFetched < propertyStates.length) {
        const countWithOwner = propertyStates.filter(
          (p: { owner?: { owner?: unknown } }) => !!p.owner?.owner
        ).length
        const countWithBlob = propertyStates.filter((p: { blob?: unknown }) => !!p.blob).length
        if (countWithOwner < propertyStates.length) {
          status = `Loaded owners for ${countWithOwner} out of ${propertyStates.length} properties...`
        } else if (countWithBlob < propertyStates.length) {
          status = `Loaded addresses for ${countWithBlob} out of ${propertyStates.length} properties...`
        } else {
          const countWithLeads = propertyStates.filter(
            (p: { leads?: unknown }) => p.leads !== undefined && p.leads !== null
          ).length
          const countWithOrders = propertyStates.filter(
            (p: { orders?: unknown }) => p.orders !== undefined && p.orders !== null
          ).length
          if (propertiesFetched === 0 && countWithLeads < propertyStates.length) {
            status = `Loaded booking dates for ${countWithLeads} out of ${propertyStates.length} properties...`
          } else if (propertiesFetched === 0 && countWithOrders < propertyStates.length) {
            status = `Loaded booking payments for ${countWithOrders} out of ${propertyStates.length} properties...`
          } else {
            status = `Loaded booking payments for ${propertiesFetched} out of ${propertyStates.length} properties...`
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
    (window as unknown as { blobFromHostfully: unknown }).blobFromHostfully = blobFromHostfully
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
              {failed ? status : "This normally takes a few minutes."}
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
