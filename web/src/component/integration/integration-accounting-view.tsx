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
  Typography,
} from "@material-ui/core"
import { KtLink } from "../kt-link"
import { useEnsureDefaultBookingValuation } from "../../lib/data/valuation-ops"
import BookingValuationView from "../valuation/booking-valuation-view"
import Gv from "../grid/gv"
import { ExpandMore } from "@material-ui/icons"
import Gh from "../grid/gh"
import CardDescription from "../valuation/card-description"
import ContainedIconButton from "../valuation/contained-icon-button"

export const IntegrationAccountingView: React.FunctionComponent = () => {
  const { data, loading } = useImportStream()
  const router = useRouter()
  const { defaultValuation } = useEnsureDefaultBookingValuation()
  const [bookingsExpanded, setBookingsExpanded] = useState(false)
  const [invoiceExpanded, setInvoiceExpanded] = useState(false)
  const [viewsEverExpanded, setViewsEverExpanded] = useState({ bookings: false, invoice: false })
  const unstarted = !loading && !data?.id
  const onExpand = (view: "invoice" | "bookings", expanded: boolean) => {
    if (view === "invoice") {
      setInvoiceExpanded(expanded)
      setBookingsExpanded(false)
    } else {
      setBookingsExpanded(expanded)
      setInvoiceExpanded(false)
    }
    if (expanded && !viewsEverExpanded[view]) {
      const copy = { ...viewsEverExpanded }
      copy[view] = true
      setViewsEverExpanded(copy)
    }
  }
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
            <Accordion
              expanded={bookingsExpanded}
              elevation={0}
              onChange={(_, expanded) => onExpand("bookings", expanded)}
            >
              <AccordionSummary
                expandIcon={
                  <ContainedIconButton disableElevation={bookingsExpanded}>
                    <ExpandMore />
                  </ContainedIconButton>
                }
              >
                <Typography variant={"h6"}>Bookings: Net Income and Fees</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Gv left>
                  {defaultValuation && (
                    <BookingValuationView
                      valuation={defaultValuation}
                      closing={!bookingsExpanded}
                    />
                  )}
                </Gv>
              </AccordionDetails>
            </Accordion>
            <Accordion
              expanded={invoiceExpanded}
              elevation={0}
              onChange={(_, expanded) => onExpand("invoice", expanded)}
            >
              <AccordionSummary
                expandIcon={
                  <ContainedIconButton disableElevation={invoiceExpanded}>
                    <ExpandMore />
                  </ContainedIconButton>
                }
              >
                <Typography variant={"h6"}>Invoices: Amount Owed</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Gv>
                  <Card variant={"outlined"}>
                    <CardDescription>Here is your default formula for invoices.</CardDescription>
                    <CardContent>
                      <Gh>
                        <Typography>Nothing to see here yet. La la la.</Typography>
                      </Gh>
                    </CardContent>
                  </Card>
                </Gv>
              </AccordionDetails>
            </Accordion>
          </Gv>
        )}
      </CardContent>
      {!unstarted && (
        <CardActions>
          <Gv>
            <Gh>
              <Button
                onClick={() => router.push("/dashboard")}
                color={"secondary"}
                variant={"contained"}
                disabled={!(viewsEverExpanded.invoice && viewsEverExpanded.bookings)}
              >
                Complete
              </Button>
            </Gh>

            <Gh squish>
              <Typography color={"textSecondary"} variant={"body2"}>
                {viewsEverExpanded.invoice && viewsEverExpanded.bookings
                  ? "You'll be able to come back to this later."
                  : "To continue, review bookings and invoices."}
              </Typography>
            </Gh>
          </Gv>
        </CardActions>
      )}
    </Card>
  )
}
