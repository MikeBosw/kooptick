import React from "react"
import { useImportStream } from "../../lib/data/integration-ops"
import { useRouter } from "next/router"
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Typography,
} from "@material-ui/core"
import { KtLink } from "../kt-link"
import { useEnsureDefaultBookingValuation } from "../../lib/data/valuation-ops"
import BookingValuationView from "../valuation/booking-valuation-view"
import Gv from "../grid/gv"

export const IntegrationAccountingView: React.FunctionComponent = () => {
  const { data, loading } = useImportStream()
  const router = useRouter()
  const { defaultValuation } = useEnsureDefaultBookingValuation()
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
          <Gv left>
            <Divider />
            <Typography variant={"h6"}>Bookings: Net Income</Typography>
            <Typography>Here is your default formula for each booking.</Typography>
            {defaultValuation && <BookingValuationView valuation={defaultValuation} />}
            <Typography>Use the edit button if you wish to change it.</Typography>
            <Typography color={"textSecondary"} variant={"body2"}>
              You can come back to this later.
            </Typography>
            <p />
            <Divider />
            <Typography variant={"h6"}>Invoice: Amount Owed</Typography>
            <Typography>Here is your default formula for each invoice.</Typography>
            <Typography variant={"overline"}>[TODO]</Typography>
            <Typography color={"textSecondary"} variant={"body2"}>
              You can come back to this later too.
            </Typography>
          </Gv>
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
