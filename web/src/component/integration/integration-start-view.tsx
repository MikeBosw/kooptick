import React, { useEffect, useState } from "react"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { useCreateImportRequest } from "../../lib/data/integration-ops"
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Collapse,
  FormControlLabel,
  FormHelperText,
  Grid,
  Radio,
  RadioGroup,
  TextField,
  Theme,
  Typography,
} from "@mui/material"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import { useLoadingRouterWithLoadingKey } from "../../lib/route/loading-router"
import { KtLink } from "../kt-link"
import Announce from "../announce/announce"
import Gv from "../grid/gv"
import makeStyles from "@mui/styles/makeStyles"
import { Env } from "../../lib/env/env"
import { toJsonizableError } from "../../lib/error/error"

const DISABLE_API_KEY_OPTION_PER_SEEMINGLY_IDIOTIC_HOSTFULLY_REQUEST = false

const useStyles = makeStyles((theme: Theme) => ({
  howDoILookUp: {
    color: theme.palette.primary.dark,
  },
}))

const ApiKeyHelper: React.FunctionComponent<{ hide: () => void }> = ({ hide }) => {
  return (
    <Gv>
      <Typography>Your API key appears a little ways down the Agency Settings page.</Typography>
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

const UuidHelper: React.FunctionComponent<{ hide: () => void }> = ({ hide }) => {
  return (
    <div style={{ overflow: "hidden" }}>
      <Gv>
        <Typography>
          In Hostfully, the UID appears under Agency Settings at the <b>very bottom</b>.
        </Typography>
        <Typography>It looks something like this:</Typography>
        <p>
          <div style={{ textAlign: "center" }}>
            <img src={"/example_agency_uid.png"} alt={"example agency UID"} width={"300px"} />
          </div>
        </p>
        <Typography>1. In another tab, make sure you&apos;re signed in to Hostfully.</Typography>
        <Typography>
          2. To go to the Agency Settings in Hostfully,{" "}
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
        <Typography>3. Scroll all the way down and copy the UID that appears there.</Typography>
        <FormHelperText>
          If the page fails to open, try visiting: https://platform.hostfully.com/agency.jsp
        </FormHelperText>
      </Gv>
    </div>
  )
}

export const IntegrationStartView: React.FunctionComponent<{
  onStart: () => void
  fakeKey: string
  fakeUid: string
}> = ({ onStart, fakeKey, fakeUid }) => {
  if (!Env.browser) {
    return <span />
  }
  const classes = useStyles()
  const valuationStore = useValuationStore()
  valuationStore.getOrCreateBookingDefault()
  valuationStore.getOrCreateDisbursementDefault()
  valuationStore.getOrCreateChargebackDefault()
  const { alerter } = useAlerts()
  const router = useLoadingRouterWithLoadingKey("integration-start-page-to-await-page")
  const [requestInFlight, setRequestInFlight] = useState(false)
  const createImportRequest = useCreateImportRequest()
  const [apiKeyOrUuid, setApiKeyOrUuid] = useState("")
  const [showApiKeyOrUuidHelper, setShowApiKeyOrUuidHelper] = useState(false)
  const [hostfullyAccountType, setHostfullyAccountType] = useState<
    "premium" | "non-premium" | undefined
  >(DISABLE_API_KEY_OPTION_PER_SEEMINGLY_IDIOTIC_HOSTFULLY_REQUEST ? "non-premium" : undefined)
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
  }, [apiKeyError, hostfullyAccountType])
  useEffect(() => {
    if (!hostfullyAccountType) {
      return
    }
    const timeout = setTimeout(() => {
      setApiKeyConfusion(true)
    }, 3000)
    return () => clearTimeout(timeout)
  }, [hostfullyAccountType])

  const nameOfKeyField = hostfullyAccountType === "premium" ? "API key" : "agency UID"
  const validApiKey = apiKeyOrUuid.match(/^[a-zA-Z0-9]+$/) && apiKeyOrUuid.length > 10
  const validUuid =
    apiKeyOrUuid.match(
      /^([a-zA-Z0-9]){8}-([a-zA-Z0-9]){4}-([a-zA-Z0-9]){4}-([a-zA-Z0-9]){4}-([a-zA-Z0-9]){12}$/
    ) && apiKeyOrUuid.length > 10
  const onClick = () => {
    if (!apiKeyOrUuid) {
      setApiKeyError(`Please enter your Hostfully ${nameOfKeyField} here to continue.`)
      return
    }
    if (apiKeyOrUuid.length < 5) {
      setApiKeyError(`This value is too short to be a Hostfully ${nameOfKeyField}.`)
      return
    }
    setRequestInFlight(true)
    createImportRequest({ apiKey: apiKeyOrUuid })
      .then(() => {
        onStart()
        router.goToRoute("/onboard/await", "on-click")
      })
      .catch((e) => {
        alerter.tellKooptian("Sorry, an error just occurred.\nPlease wait a minute and try again.")
        alerter.alertAdmin("failure to request new import", "", toJsonizableError(e))
      })
      .finally(() => {
        setRequestInFlight(false)
      })
  }

  function validateKeyOrUid(
    value: string,
    accountType: typeof hostfullyAccountType = hostfullyAccountType
  ) {
    if (value.indexOf("-") >= 0 && accountType === "premium") {
      setApiKeyError("This looks like a UID, not an API key.")
      setApiKeyConfusion(true)
    } else if (value.length >= 10 && value.indexOf("-") == -1 && accountType === "non-premium") {
      setApiKeyError("This looks like a premium account API key, not a UID.")
      setApiKeyConfusion(true)
    } else {
      setApiKeyError("")
    }
  }

  return (
    <Card>
      <CardHeader title={"Start an Import"} subheader={"Step 1 out of 3"} />
      <CardContent>
        <div>
          <Typography>{"Let's"} import your bookings and clients from Hostfully.</Typography>
          <p />
          {!DISABLE_API_KEY_OPTION_PER_SEEMINGLY_IDIOTIC_HOSTFULLY_REQUEST && (
            <span>
              <Typography>To get started, what kind of Hostfully account do you have?</Typography>
              <p />
            </span>
          )}
          {!DISABLE_API_KEY_OPTION_PER_SEEMINGLY_IDIOTIC_HOSTFULLY_REQUEST && (
            <RadioGroup>
              {(["premium", "non-premium"] as ReadonlyArray<"premium" | "non-premium">).map((p) => (
                <FormControlLabel
                  key={p}
                  control={
                    <Radio
                      color={"primary"}
                      onClick={() => {
                        setHostfullyAccountType(p)
                        validateKeyOrUid(apiKeyOrUuid, p)
                      }}
                      checked={hostfullyAccountType === p}
                    />
                  }
                  label={
                    p === "premium"
                      ? "I have a Premium or Gold account with Hostfully."
                      : "My Hostfully account is neither Premium nor Gold."
                  }
                />
              ))}
            </RadioGroup>
          )}
          <p />
          <Collapse in={apiKeyConfusion}>
            <div style={{ textAlign: "center" }}>
              <KtLink
                onClick={() => setShowApiKeyOrUuidHelper(true)}
                href={"#"}
                linkClassName={classes.howDoILookUp}
              >
                <Typography className={classes.howDoILookUp}>
                  How do I look up my {nameOfKeyField}?
                </Typography>
              </KtLink>
            </div>
            <p />
          </Collapse>
          <Announce
            open={showApiKeyOrUuidHelper}
            onClose={() => {
              setShowApiKeyOrUuidHelper(false)
            }}
            title={`Where is my ${nameOfKeyField}?`}
            closeButtonText={"Back"}
          >
            {hostfullyAccountType === "premium" ? (
              <ApiKeyHelper hide={() => setShowApiKeyOrUuidHelper(false)} />
            ) : (
              <UuidHelper hide={() => setShowApiKeyOrUuidHelper(false)} />
            )}
          </Announce>
        </div>
        <Grid direction={"column"} container alignContent={"stretch"} alignItems={"stretch"}>
          <Grid item>
            <TextField
              InputProps={Env.demo ? { type: "password" } : {}}
              value={apiKeyOrUuid}
              disabled={!hostfullyAccountType}
              label={
                hostfullyAccountType
                  ? `Enter your ${nameOfKeyField} here.`
                  : "Please specify an account type."
              }
              onChange={(e) => {
                const value = e.target.value
                validateKeyOrUid(value)
                setApiKeyOrUuid(value.replaceAll(/[^a-zA-Z0-9\\-]/g, ""))
              }}
              autoFocus
              placeholder={
                hostfullyAccountType
                  ? `For example, ${hostfullyAccountType === "premium" ? fakeKey : fakeUid}`
                  : "Choose an account type."
              }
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
              disabled={
                requestInFlight ||
                (hostfullyAccountType === "premium" && !validApiKey) ||
                (hostfullyAccountType === "non-premium" && !validUuid)
              }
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
