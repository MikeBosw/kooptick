import React, { useEffect } from "react"
import { useRouter } from "next/router"
import { useImportStream } from "../../lib/data/integration-ops"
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

const useStyles = makeStyles((theme: Theme) => ({
  errorMessage: {
    color: theme.palette.error.main,
  },
  hidden: {
    visibility: "hidden",
  },
}))

export const IntegrationAwaitView: React.FunctionComponent<{ beganImport: boolean }> = ({
  beganImport,
}) => {
  const classes = useStyles()
  const router = useRouter()
  const { data, loading } = useImportStream()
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

  if (disbursementError) {
    console.log("failed to create disbursement valuation:", disbursementError)
  }
  if (chargebackError) {
    console.log("failed to create disbursement valuation:", chargebackError)
  }
  const unstarted = !loading && !data?.id && !beganImport
  const terminated = !!data?.import_state?.blob && !!data?.import_state.terminated
  const blobFromHostfully = data?.import_state?.blob.blobFromHostfully
  const apiKeyDenied = terminated && JSON.stringify(blobFromHostfully) === "{}"
  const failed = apiKeyDenied
  const success =
    ((terminated && data?.import_state?.blob.successness === "SUCCESS") ||
      data?.import_state?.succeeded_ever) &&
    !!defaultValuationBooking &&
    !!defaultValuationDisbursement &&
    !!defaultValuationChargeback
  console.log({
    terminated,
    successness: data?.import_state?.blob.successness,
    succeeded_ever: data?.import_state?.succeeded_ever,
    defaultValuationBooking,
    defaultValuationDisbursement,
    defaultValuationChargeback,
  })

  useEffect(() => {
    if (!success) {
      return
    }
    const timeout = setTimeout(() => router.push("/onboard/verify").then(), 750)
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
    const summary = data?.import_state?.blob.hostfullySummary as
      | {
          ownersLoaded?: number
          bookingsToCreate?: number
          propertiesFetched: number
          propertiesToFetch?: number
        }
      | undefined
    if (summary?.propertiesToFetch || summary?.bookingsToCreate) {
      const { bookingsToCreate, propertiesFetched, propertiesToFetch } = summary
      if (!propertiesToFetch) {
        status = "Looking up properties..."
      } else if (propertiesToFetch !== propertiesFetched) {
        status = `Fetching ${propertiesToFetch} properties...`
      } else if (bookingsToCreate) {
        if (data?.bookingCount) {
          status = `Created ${data?.bookingCount} out of ${bookingsToCreate} bookings...`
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
  return (
    <Card>
      <CardHeader
        title={`Import ${failed ? "Unsuccessful" : "Progress"}`}
        subheader={"Step 1 out of 3"}
      />
      <CardContent>
        {unstarted ? (
          <div>
            <Typography>
              First, <KtLink href={"/onboard/start"}>import bookings</KtLink> from Hostfully.
            </Typography>
          </div>
        ) : (
          <div>
            <Typography>You requested a Hostfully import.</Typography>
            <p />
            <Typography className={failed ? classes.errorMessage : ""}>
              {failed ? status : "This should take about 1 to 2 minutes."}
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
            <Grid
              direction={"column"}
              container
              alignContent={"flex-start"}
              alignItems={"flex-start"}
              spacing={2}
            >
              <Grid item>
                <Typography variant={"body2"}>
                  {failed ? <span>For help, contact {HELP}.</span> : status}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
