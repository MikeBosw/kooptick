import React, { useEffect, useState } from "react"
import { useCreateImportRequest, useImportStream } from "../../lib/integration/integration-ops"
import ErrorText from "../error-text"
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CircularProgress,
  Divider,
  Grid,
  LinearProgress,
  TextField,
  Typography,
} from "@material-ui/core"
import { HELP } from "../../lib/alerts/alerts"
import { useAlerts } from "../../lib/alerts/alerts-context"
import JsonSafe from "../../lib/json-safe"
import { useKooptian } from "../../lib/auth/auth-context"

function makeFakeKey(length: number): string {
  let result = ""
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  const charactersLength = characters.length
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength))
  }
  return result
}

const AwaitIntegrationView: React.FunctionComponent = () => {
  return (
    <Card>
      <CardHeader title={"Wait"} subheader={"Step 2 out of 3"} />
      <CardContent>
        <div>
          <Typography>Your Hostfully import has been started.</Typography>
          <p />
          <Typography>This should take about 1 to 2 minutes.</Typography>
          <p />
        </div>
        <LinearProgress color={"secondary"} variant={"indeterminate"} />
        <Grid direction={"column"} container spacing={2}>
          <Grid item>
            <Divider />
          </Grid>
          <Grid item>
            <Grid
              direction={"column"}
              container
              alignContent={"center"}
              alignItems={"center"}
              spacing={2}
            >
              <Grid item>
                <Typography variant={"body2"}>Verifying API key.</Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

const StartIntegrationView: React.FunctionComponent = () => {
  const { alerter } = useAlerts()
  const kooptian = useKooptian()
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

  return (
    <Card>
      <CardHeader title={"Start an Import"} subheader={"Step 1 out of 3"} />
      <CardContent>
        <div>
          <Typography>{"Let's"} import your bookings and clients from Hostfully.</Typography>
          <p />
          <Typography>To get started, enter your Hostfully API key.</Typography>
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
              placeholder={`For example, ${makeFakeKey(16)}`}
              fullWidth
              error={!!apiKeyError}
              helperText={apiKeyError || " "}
            />
          </Grid>
        </Grid>
      </CardContent>
      <CardActions>
        <Grid direction={"column"} container alignContent={"flex-start"} alignItems={"flex-start"}>
          <Grid item>
            <Button
              color={"primary"}
              disabled={requestInFlight}
              onClick={() => {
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
                  .catch((e) => {
                    alerter.tellKooptian(
                      `There was an error starting the import. Please try again or contact ${HELP}.`
                    )
                    alerter.tellAdmin(
                      "failure to request new import",
                      JsonSafe.stringify(e),
                      kooptian || null,
                      e
                    )
                  })
                  .finally(() => {
                    setRequestInFlight(false)
                  })
              }}
            >
              Import →
            </Button>
          </Grid>
        </Grid>
      </CardActions>
    </Card>
  )
}

const IntegrationView: React.FunctionComponent = () => {
  const { data, error, loading } = useImportStream()
  if (loading) {
    return <p>Your account is now loading.</p>
  }
  if (error) {
    return (
      <p>
        <ErrorText errorKey={"integration-setup-failure"} error={error}>
          There was an error loading your account.
        </ErrorText>
      </p>
    )
  }
  if (!data?.id) {
    return <StartIntegrationView />
  }
  if (!data.import_state?.succeeded_ever) {
    return <AwaitIntegrationView />
  }
  return <p>Integration complete!</p>
}

export default IntegrationView
