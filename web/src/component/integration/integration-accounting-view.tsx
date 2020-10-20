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

export const IntegrationAccountingView: React.FunctionComponent = () => {
  const { data, loading } = useImportStream()
  const router = useRouter()
  const unstarted = !loading && !data?.id
  return (
    <Card>
      <CardHeader title={"Set Up Invoicing"} subheader={"Step 3 out of 3"} />
      <CardContent>
        {unstarted ? (
          <div>
            <Typography>
              First, <KtLink href={"/onboard/start"}>import bookings</KtLink> from Hostfully.
            </Typography>
          </div>
        ) : (
          <div>
            <div>
              <Typography>How would you like to define booking income?</Typography>
              <p />
              <Typography>You can change this later.</Typography>
              <p />
              <Typography>[booking valuation editor]</Typography>
            </div>
            <p />
            <div>
              <Typography>What invoice formula would you like to use?</Typography>
              <p />
              <Typography>You can change this later.</Typography>
              <p />
              <Typography>[invoice valuation editor]</Typography>
            </div>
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
