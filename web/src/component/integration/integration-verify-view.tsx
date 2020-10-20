import React from "react"
import { useImportStream } from "../../lib/data/integration-ops"
import { useRouter } from "next/router"
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Grid,
  Typography,
} from "@material-ui/core"
import { KtLink } from "../kt-link"

export const IntegrationVerifyView: React.FunctionComponent = () => {
  const { data, loading } = useImportStream()
  const router = useRouter()
  const unstarted = !loading && !data?.id
  return (
    <Card>
      <CardHeader title={"Verify Integration"} subheader={"Step 2 out of 3"} />
      <CardContent>
        {unstarted ? (
          <div>
            <Typography>
              First, <KtLink href={"/onboard/start"}>import bookings</KtLink> from Hostfully.
            </Typography>
          </div>
        ) : (
          <div>
            <Typography>Your Hostfully import has completed.</Typography>
            <p />
            <Typography>There [is|are] [number] [property|properties] missing a client.</Typography>
            <p />
            <Typography>Which client owns [this|these] [property|properties]?</Typography>
            <p />
            <Typography>[ignore] | [choose] | [choose OTHER (create client)]</Typography>
          </div>
        )}
      </CardContent>
      {!unstarted && (
        <CardActions>
          <Grid container justify={"center"}>
            <Grid item>
              <Button
                onClick={() => router.push("/onboard/accounting")}
                color={"secondary"}
                variant={"contained"}
              >
                Continue
              </Button>
            </Grid>
          </Grid>
        </CardActions>
      )}
    </Card>
  )
}
