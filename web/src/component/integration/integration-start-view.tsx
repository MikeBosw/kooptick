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
  Collapse,
  FormHelperText,
  Grid,
  TextField,
  Typography,
} from "@material-ui/core"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import { useLoadingRouterWithLoadingKey } from "../../lib/route/loading-router"
import { KtLink } from "../kt-link"
import Announce from "../announce/announce"
import Gv from "../grid/gv"

const ApiKeyHelper: React.FunctionComponent<{ hide: () => void }> = ({ hide }) => {
  return (
    <Gv>
      <Typography>Your API key appears on the Agency Settings page within Hostfully.</Typography>
      <Typography>To go there now, first sign in to Hostfully in another tab.</Typography>
      <Typography>
        Then{" "}
        <KtLink
          doNotPreventDefault
          onClick={hide}
          newTab
          href={"https://platform.hostfully.com/agency.jsp"}
        >
          click here
        </KtLink>
        .
      </Typography>
      <FormHelperText>
        If the page fails to open, try visiting: https://platform.hostfully.com/agency.jsp
      </FormHelperText>
    </Gv>
  )
}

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
  const [showApiKeyHelper, setShowApiKeyHelper] = useState(false)
  // indicates that we should offer the API key helper pop-up
  const [apiKeyConfusion, setApiKeyConfusion] = useState(false)
  // helper text to display to the user
  const [apiKeyError, setApiKeyError] = useState("")
  // clear any error messages 7 seconds after they've been displayed
  useEffect(() => {
    const timeout = setTimeout(() => {
      setApiKeyError("")
    }, 7000)
    return () => clearTimeout(timeout)
  }, [apiKeyError])
  useEffect(() => {
    const timeout = setTimeout(() => {
      setApiKeyConfusion(true)
    }, 3000)
    return () => clearTimeout(timeout)
  })

  const validApiKey = apiKey.match(/^[a-zA-Z0-9]+$/) && apiKey.length > 10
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
        alerter.alertAdmin("failure to request new import", JsonSafe.stringify(e), e)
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
          <Collapse in={apiKeyConfusion}>
            <KtLink onClick={() => setShowApiKeyHelper(true)} href={"#"}>
              How do I look up my API key?
            </KtLink>
            <p />
          </Collapse>
          <Announce
            open={showApiKeyHelper}
            onClose={() => {
              setShowApiKeyHelper(false)
            }}
            title={"Where is my API key?"}
            closeButtonText={"Back"}
          >
            <ApiKeyHelper hide={() => setShowApiKeyHelper(false)} />
          </Announce>
        </div>
        <Grid direction={"column"} container alignContent={"stretch"} alignItems={"stretch"}>
          <Grid item>
            <TextField
              value={apiKey}
              onChange={(e) => {
                const value = e.target.value
                if (value.indexOf("-") >= 0) {
                  setApiKeyError("This looks like a UID, not an API key.")
                  setApiKeyConfusion(true)
                } else {
                  setApiKeyError("")
                }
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
              disabled={requestInFlight || !validApiKey}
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
