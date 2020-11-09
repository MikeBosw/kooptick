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
import { useEnsureDefaultBookingValuation } from "../../lib/data/valuation-ops"
import BookingValuationView from "../valuation/booking-valuation-view"
import Gv from "../grid/gv"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"

const useStyles = makeStyles((theme: Theme) => ({
  valuationEditorCard: {},
  valuationEditorCardContent: {
    paddingBottom: theme.spacing(),
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },
}))

export const IntegrationAccountingView: React.FunctionComponent = () => {
  const { data, loading } = useImportStream()
  const router = useRouter()
  const { defaultValuation } = useEnsureDefaultBookingValuation()
  const unstarted = !loading && !data?.id
  const classes = useStyles()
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
            <Typography variant={"h6"}>Bookings: Net Income</Typography>
            <Typography>Here is your default setup for bookings.</Typography>
            <Typography color={"textSecondary"} variant={"body2"}>
              You can edit this, leave it as-is, or come back to it later.
            </Typography>
            <Card className={classes.valuationEditorCard} variant={"outlined"}>
              <CardContent className={classes.valuationEditorCardContent}>
                {defaultValuation && <BookingValuationView valuation={defaultValuation} />}
              </CardContent>
            </Card>
            <Typography variant={"h6"}>Invoices: Amount Owed</Typography>
            <Typography>Here is your default formula for invoices.</Typography>
            <Typography variant={"overline"}>[TODO]</Typography>
            <Typography color={"textSecondary"} variant={"body2"}>
              You can come back to this later, too.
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
