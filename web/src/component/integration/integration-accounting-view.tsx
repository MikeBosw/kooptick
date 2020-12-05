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
import BookingValuationView from "../valuation/booking-valuation-view"
import Gv from "../grid/gv"
import { ExpandMore } from "@material-ui/icons"
import Gh from "../grid/gh"
import ContainedIconButton from "../valuation/contained-icon-button"
import InvoiceValuationView from "../valuation/invoice-valuation-view"
import { useLoadingEffect } from "../../lib/loading/loading-context"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"

export const IntegrationAccountingView: React.FunctionComponent = () => {
  const { data, loading } = useImportStream()
  const router = useRouter()
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation } = valuationStore.getOrCreateBookingDefault()
  const { data: defaultDisbursementValuation } = valuationStore.getOrCreateDisbursementDefault()
  const { data: defaultChargebackValuation } = valuationStore.getOrCreateChargebackDefault()
  const [bookingsExpanded, setBookingsExpanded] = useState(false)
  const [invoiceExpanded, setInvoiceExpanded] = useState(false)
  const [viewsEverExpanded, setViewsEverExpanded] = useState({ bookings: false, invoice: false })
  useLoadingEffect(
    "integration-accounting-view",
    loading ||
      !defaultBookingValuation ||
      !defaultDisbursementValuation ||
      !defaultChargebackValuation,
    [loading, defaultBookingValuation, defaultDisbursementValuation, defaultChargebackValuation]
  )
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
                <Typography variant={"h6"}>Invoices: Disbursement and Chargeback</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Gv>
                  {defaultDisbursementValuation && (
                    <InvoiceValuationView valuation={defaultDisbursementValuation} />
                  )}
                  <div />
                  {defaultChargebackValuation && (
                    <InvoiceValuationView valuation={defaultChargebackValuation} />
                  )}
                </Gv>
              </AccordionDetails>
            </Accordion>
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
                <Typography variant={"h6"}>Bookings: Income and Fees</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Gv left>
                  {defaultBookingValuation && (
                    <BookingValuationView
                      valuation={defaultBookingValuation}
                      closing={!bookingsExpanded}
                    />
                  )}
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
                  : "To continue, review invoices and bookings."}
              </Typography>
            </Gh>
          </Gv>
        </CardActions>
      )}
    </Card>
  )
}
