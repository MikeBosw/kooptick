import React, { useEffect, useState } from "react"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { useCreateImportRequest } from "../../lib/data/integration-ops"
import JsonSafe from "../../lib/json-safe"
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Grid,
  TextField,
  Typography,
} from "@material-ui/core"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import { useLoadingRouterWithLoadingKey } from "../../lib/route/loading-router"

export const IntegrationStartView: React.FunctionComponent<{
  onStart: () => void
  fakeKey: string
}> = ({ onStart, fakeKey }) => {
  if (!process.browser) {
    return <span />
  }
  const valuationStore = useValuationStore()
  valuationStore.getOrCreateBookingDefault()
  valuationStore.getOrCreateDisbursementDefault()
  valuationStore.getOrCreateChargebackDefault()
  const { alerter } = useAlerts()
  const router = useLoadingRouterWithLoadingKey("integration-start-page-to-await-page")
  const [requestInFlight, setRequestInFlight] = useState(false)
  const createImportRequest = useCreateImportRequest()
  const [apiKey, setApiKey] = useState("")
  // helper text to display to the user
  const [apiKeyError, setApiKeyError] = useState("")
  // clear any error messages 7 seconds after they've been displayed
  useEffect(() => {
    const timeout = setTimeout(() => {
      setApiKeyError("")
    }, 7000)
    return () => clearTimeout(timeout)
  }, [apiKeyError])

  const onClick = () => {
    if (!apiKey) {
      setApiKeyError("Please enter your Hostfully API key here to continue.")
      return
    }
    if (apiKey.length < 5) {
      setApiKeyError("This value is too short to be a Hostfully API key.")
      return
    }
    setRequestInFlight(true)
    createImportRequest({ apiKey })
      .then(() => {
        onStart()
        router.goToRoute("/onboard/await", "on-click")
      })
      .catch((e) => {
        alerter.tellKooptian("Oh no! An error just occurred.\nPlease wait a minute and try again.")
        alerter.tellAdmin("failure to request new import", JsonSafe.stringify(e), e)
      })
      .finally(() => {
        setRequestInFlight(false)
      })
  }
  return (
    <Card>
      <CardHeader title={"Start an Import"} subheader={"Step 1 out of 3"} />
      <CardContent>
        <div>
          <Typography>{"Let's"} import your bookings and clients from Hostfully.</Typography>
          <p />
          <Typography>To get started, just enter your Hostfully API key.</Typography>
          <p />
        </div>
        <Grid direction={"column"} container alignContent={"stretch"} alignItems={"stretch"}>
          <Grid item>
            <TextField
              value={apiKey}
              onChange={(e) => {
                const value = e.target.value
                setApiKeyError("")
                setApiKey(value.replace(" ", ""))
              }}
              autoFocus
              placeholder={`For example, ${fakeKey}`}
              fullWidth
              error={!!apiKeyError}
              helperText={apiKeyError || " "}
            />
          </Grid>
        </Grid>
      </CardContent>
      <CardActions>
        <Grid direction={"column"} container alignContent={"center"} alignItems={"center"}>
          <Grid item>
            <Button
              color={"primary"}
              variant={"contained"}
              disabled={requestInFlight}
              onClick={onClick}
            >
              Import
            </Button>
          </Grid>
        </Grid>
      </CardActions>
    </Card>
  )
}
