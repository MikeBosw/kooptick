import React, { useState } from "react"
import { useImportStream } from "../../lib/data/integration-ops"
import { useRouter } from "next/router"
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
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
import { ExpandLess, ExpandMore } from "@material-ui/icons"
import exp from "constants"

export const IntegrationAccountingView: React.FunctionComponent = () => {
  const { data, loading } = useImportStream()
  const router = useRouter()
  const { defaultValuation } = useEnsureDefaultBookingValuation()
  const [bookingsExpanded, setBookingsExpanded] = useState(false)
  const [invoiceExpanded, setInvoiceExpanded] = useState(false)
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
          <Gv left squish>
            <Accordion elevation={0} onChange={(_, expanded) => setBookingsExpanded(expanded)}>
              <AccordionSummary
                expandIcon={
                  <Button
                    color={"primary"}
                    variant={"contained"}
                    disableElevation={bookingsExpanded}
                  >
                    <ExpandMore />
                  </Button>
                }
              >
                <Typography variant={"h6"}>Bookings: Net Income and Fees</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Gv left>
                  {defaultValuation && <BookingValuationView valuation={defaultValuation} />}
                  <Typography color={"textSecondary"} variant={"body2"}>
                    You can come back to this later.
                  </Typography>
                </Gv>
              </AccordionDetails>
            </Accordion>
            <Accordion elevation={0} onChange={(_, expanded) => setInvoiceExpanded(expanded)}>
              <AccordionSummary
                expandIcon={
                  <Button
                    color={"primary"}
                    variant={"contained"}
                    disableElevation={invoiceExpanded}
                  >
                    <ExpandMore />
                  </Button>
                }
              >
                <Typography variant={"h6"}>Invoices: Amount Owed</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Gv>
                  <Typography>Here is your default formula for invoices.</Typography>
                  <Typography variant={"overline"}>[TODO]</Typography>
                  <Typography color={"textSecondary"} variant={"body2"}>
                    You can come back to this later, too.
                  </Typography>
                </Gv>
              </AccordionDetails>
            </Accordion>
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
