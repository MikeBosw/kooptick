import React, { useEffect, useRef, useState } from "react"
import { useImportStream } from "../../lib/data/integration-ops"
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Typography,
} from "@mui/material"
import { KtLink } from "../kt-link"
import BookingValuationView from "../valuation/booking-valuation-view"
import Gv from "../grid/gv"
import { ExpandMore } from "@mui/icons-material"
import Gh from "../grid/gh"
import ContainedIconButton from "../contained-icon-button"
import { useLoadingEffect } from "../../lib/loading/loading-context"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../lib/data/kooptian-ops"
import { useLoadingRouterWithLoadingKey } from "../../lib/route/loading-router"
import { useRouteHash } from "../../lib/route/route"

export const IntegrationAccountingView: React.FunctionComponent<{ onboarding: boolean }> = ({
  onboarding,
}) => {
  const routeHash = useRouteHash()
  const bottomRef = useRef<HTMLDivElement>(null)
  const { data, loading: loadingImport } = useImportStream()
  const { goToRoute } = useLoadingRouterWithLoadingKey(
    "integration-accounting-page-to-dashboard-page"
  )
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation, loading: loadingDefaultBookingValuation } =
    valuationStore.getOrCreateBookingDefault()
  const { loading: loadingDefaultDisbursementValuation } =
    valuationStore.getOrCreateDisbursementDefault()
  const { loading: loadingDefaultChargebackValuation } =
    valuationStore.getOrCreateChargebackDefault()
  const [bookingsExpanded, setBookingsExpanded] = useState(
    routeHash.replaceAll("#", "") === "booking-income"
  )
  const [invoiceExpanded, setInvoiceExpanded] = useState(false)
  const [viewsEverExpanded, setViewsEverExpanded] = useState({ bookings: false, invoice: false })
  const [isUpdatingPrefs, setIsUpdatingPrefs] = useState(false)
  const { data: prefs, loading: loadingPrefs } = useKooptianPrefs()
  const updateKooptianPrefs = useUpdateKooptianPrefs()
  const hasChargeback = !!prefs?.invoices.directions.chargeback
  const hasDisbursement = !!prefs?.invoices.directions.disbursement
  const [defaultDirection, setDirection] = useState(
    hasChargeback && hasDisbursement
      ? "both"
      : hasChargeback
        ? "chargeback"
        : hasDisbursement
          ? "disbursement"
          : undefined
  )
  console.log("default direction:", defaultDirection)
  if (onboarding) {
    useLoadingEffect("integration-accounting-view", {
      loadingImport,
      loadingDefaultBookingValuation,
      loadingDefaultDisbursementValuation,
      loadingDefaultChargebackValuation,
      loadingPrefs,
    })
  }
  const computeDirection = (hasChargeback: boolean, hasDisbursement: boolean) => {
    return hasChargeback && hasDisbursement
      ? "both"
      : hasChargeback
        ? "chargeback"
        : hasDisbursement
          ? "disbursement"
          : undefined
  }
  useEffect(() => {
    if (!prefs) {
      return
    }
    setDirection(computeDirection(hasChargeback, hasDisbursement))
  }, [prefs])
  useEffect(() => {
    if (routeHash.replaceAll("#", "") !== "booking-income") {
      return
    }
    if (!bottomRef) {
      return
    }
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    setBookingsExpanded(true)
  }, [routeHash, bottomRef])

  if (!prefs) {
    return <span />
  }
  const unstarted = !loadingImport && !data?.import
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
  const onSelectInvoiceType = (value: string) => {
    console.log("selected an invoice type:", value)
    const chargeback = value === "chargeback" || value === "both"
    const disbursement = value === "disbursement" || value === "both"
    setIsUpdatingPrefs(true)
    updateKooptianPrefs({ ...prefs, invoices: { directions: { disbursement, chargeback } } })
      .then(() => {
        setDirection(computeDirection(chargeback, disbursement))
      })
      .finally(() => {
        setIsUpdatingPrefs(false)
      })
  }
  const directionDisabled = isUpdatingPrefs || !prefs

  return (
    <Card>
      <CardHeader
        title={onboarding ? "Set Up Invoicing" : "Accounting Default Settings"}
        subheader={onboarding ? "Step 3 out of 3" : ""}
      />
      <CardContent>
        {!onboarding && (
          <Gv spacious>
            <Gh>
              <Typography>
                Here you can update the formulas that Kooptick uses to compute your invoices.
              </Typography>
            </Gh>
            <Gh>
              <Typography>Existing invoice amounts are unaffected by these changes.</Typography>
            </Gh>
            <div />
            <Divider />
            <span />
          </Gv>
        )}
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
                  <FormControl component="fieldset">
                    <FormLabel component="legend">What types of invoice do you create?</FormLabel>
                    <div style={{ height: "14px" }} />
                    <RadioGroup
                      value={defaultDirection || null}
                      onChange={(_, v) => onSelectInvoiceType(v)}
                    >
                      <FormControlLabel
                        control={<Radio disabled={directionDisabled} value={"disbursement"} />}
                        label="Disbursement: I send a portion of rental revenue to the client"
                      />
                      <FormControlLabel
                        control={<Radio disabled={directionDisabled} value={"chargeback"} />}
                        label="Chargeback: the client owes me a portion of the revenue"
                      />
                      <FormControlLabel
                        control={<Radio disabled={directionDisabled} value={"both"} />}
                        label="Sometimes chargeback, sometimes disbursement"
                      />
                    </RadioGroup>
                  </FormControl>
                </Gv>
              </AccordionDetails>
            </Accordion>
            <Accordion
              expanded={bookingsExpanded}
              elevation={0}
              onChange={(_, expanded) => onExpand("bookings", expanded)}
            >
              <AccordionSummary
                disabled={!hasChargeback && !hasDisbursement}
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
                      onboarding={onboarding}
                    />
                  )}
                </Gv>
              </AccordionDetails>
            </Accordion>
          </Gv>
        )}
      </CardContent>
      {!unstarted && onboarding && (
        <CardActions>
          <Gv>
            <Gh>
              <Button
                onClick={() => goToRoute("/invoices/create-batch", "on-click")}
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
      <div ref={bottomRef} />
    </Card>
  )
}
