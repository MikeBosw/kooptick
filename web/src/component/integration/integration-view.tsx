import React, { useEffect, useState } from "react"
import { useIntegrationStream } from "../../lib/integration/integration-stream"
import ErrorText from "../error-text"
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

function makeFakeKey(length: number): string {
  let result = ""
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  const charactersLength = characters.length
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength))
  }
  return result
}

const StartIntegrationView: React.FunctionComponent = () => {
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
          <Typography>Enter your Hostfully API key to begin:</Typography>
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
              placeholder={makeFakeKey(16)}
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
              onClick={() => {
                if (!apiKey) {
                  setApiKeyError("Please enter your Hostfully API key here to continue.")
                  return
                }
                if (apiKey.length < 5) {
                  setApiKeyError("This value is too short to be a Hostfully API key.")
                  return
                }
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
  const { data, error, loading } = useIntegrationStream()
  if (loading) {
    return <p>Your account is now loading.</p>
  }
  if (error) {
    return (
      <p>
        <ErrorText errorKey={""} error={error}>
          There was an error loading your account. Sorry! Please contact mb@kooptick.com for help.
        </ErrorText>
      </p>
    )
  }
  if (!data?.request_id) {
    return <StartIntegrationView />
  }
  return <p>Integration View</p>
}

export default IntegrationView
