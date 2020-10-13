import React, { useEffect, useState } from "react"
import { useCreateImportRequest, useImportStream } from "../../lib/data/integration-ops"
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  TextField,
  Theme,
  Typography,
} from "@material-ui/core"
import { useAlerts } from "../../lib/alerts/alerts-context"
import JsonSafe from "../../lib/json-safe"
import { useKooptian } from "../../lib/auth/auth-context"
import { makeStyles } from "@material-ui/core/styles"
import { ArrowForwardIos } from "@material-ui/icons"
import { useRouter } from "next/router"
import WhenReady from "../when-ready"
import { HELP } from "../../lib/alerts/help"
import { KtLink } from "../kt-link"

const useStyles = makeStyles((theme: Theme) => ({
  errorMessage: {
    color: theme.palette.error.main,
  },
  hidden: {
    visibility: "hidden",
  },
}))

const makeFakeKey = (length: number): string => {
  let result = ""
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  const charactersLength = characters.length
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength))
  }
  return result
}

const fakeKey = makeFakeKey(16)

// optimistic ktg updates are not working for some reason so we cache this at page level for now
let startedImport = false

const StartIntegrationView: React.FunctionComponent = () => {
  if (!process.browser) {
    return <span />
  }
  const { alerter } = useAlerts()
  const kooptian = useKooptian()
  const router = useRouter()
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
        startedImport = true
        router.push("/onboard/await").then()
      })
      .catch((e) => {
        alerter.tellKooptian("Oh no! An error just occurred. Please wait a minute and try again.")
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

const AwaitIntegrationView: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const { data, loading } = useImportStream()
  if (data?.import_state?.blob) {
    console.log("blob:", data?.import_state?.blob)
  }
  const unstarted = !loading && !data?.id && !startedImport
  const terminated = !!data?.import_state?.blob && !!data?.import_state.terminated
  const blobFromHostfully = data?.import_state?.blob.blobFromHostfully
  const apiKeyDenied = terminated && JSON.stringify(blobFromHostfully) === "{}"
  const failed = apiKeyDenied
  const success = terminated && data?.import_state?.blob.successness === "SUCCESS"
  useEffect(() => {
    if (!success) {
      return
    }
    const timeout = setTimeout(() => router.push("/onboard/success").then(), 750)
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
    status = "Importing bookings, properties, and clients..."
  }
  return (
    <Card>
      <CardHeader
        title={`Import ${failed ? "Unsuccessful" : "Progress"}`}
        subheader={"Step 2 out of 3"}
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

const SuccessIntegrationView: React.FunctionComponent = () => {
  const { data, loading } = useImportStream()
  const router = useRouter()
  const unstarted = !loading && !data?.id
  return (
    <Card>
      <CardHeader title={"Create Invoices"} subheader={"Step 3 out of 3"} />
      <CardContent>
        {unstarted ? (
          <div>
            <Typography>
              First, <KtLink href={"/onboard/start"}>import bookings</KtLink> from Hostfully.
            </Typography>
          </div>
        ) : (
          <div>
            <Typography>Your Hostfully import has succeeded.</Typography>
            <p />
            <Typography>You can now create invoices.</Typography>
          </div>
        )}
      </CardContent>
      {!unstarted && (
        <CardActions>
          <Grid container justify={"center"}>
            <Grid item>
              <Button
                onClick={() => router.push("/dashboard")}
                color={"secondary"}
                variant={"contained"}
              >
                Complete
              </Button>
            </Grid>
          </Grid>
        </CardActions>
      )}
    </Card>
  )
}

const IntegrationView: React.FunctionComponent = () => {
  const { loading, error } = useImportStream()
  const router = useRouter()
  const { pid } = router.query
  return (
    <WhenReady loading={loading || !pid} error={error}>
      <span>
        {pid === "start" && <StartIntegrationView />}
        {pid === "await" && <AwaitIntegrationView />}
        {pid === "success" && <SuccessIntegrationView />}
      </span>
    </WhenReady>
  )
}

export default IntegrationView
