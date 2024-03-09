import React, { useEffect, useState } from "react"
import { RealtyBookings, useRealtyStreamOfClient } from "../../../../lib/data/realty-ops"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import Booking, { isCancellation } from "../../../../entity/booking"
import { be } from "../../../../lib/nulls"
import { isReady } from "../../../../lib/ktg/ktg"
import Accordion from "@mui/material/Accordion"
import {
  AccordionDetails,
  AccordionSummary,
  Autocomplete,
  FormControl,
  FormControlLabel,
  LinearProgress,
  Radio,
  RadioGroup,
  TextField,
} from "@mui/material"
import EntitySelectByDate from "../../../entity-view/entity-select-by-date"
import BookingRenderMeta from "../../../entity-render/booking-render"
import stylez from "../../../../styles/Common.module.css"
import Arrays from "../../../../lib/arrays"
import Gv from "../../../grid/gv"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import { toBooking, toBookingComposite } from "../../../../entity/booking-composite"
import BookingCompositeRenderMeta from "../../../entity-render/booking-composite-render"
import { toSentenceCase } from "../../../../lib/text/text"
import Gh from "../../../grid/gh"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { createComputationContext } from "../../../../lib/invoice/booking-computation"
import { useDefaultBookingValuationStream } from "../../../../lib/data/booking-valuation-ops"

Arrays.extend()

const InvoiceSelectBookings: React.FunctionComponent<{
  show: boolean
  onSave: () => void
  onCancel: () => void
  entity: InvoiceComposite
}> = ({ show, entity: invoice, onSave, onCancel }) => {
  // we do want the latest realties and the latest bookings when we're selecting bookings to add.
  const getRealtyStream = useRealtyStreamOfClient("FOR_SELECTING_NEW_BOOKINGS")
  const updateInvoice = useUpdateInvoice()
  const bookingMeta = BookingRenderMeta.create()
  const bookingCompositeMeta = BookingCompositeRenderMeta.create()
  const persistedSelection = invoice.bookings.map((b) => toBooking(b, bookingMeta)) || []
  const [selection, setSelection] = useState<readonly Booking[]>(persistedSelection)
  const [shouldSave, setShouldSave] = useState(false)
  const [realtyBookings, setRealtyBookings] = useState<RealtyBookings>()
  const { data: prefs } = useKooptianPrefs()
  const { data: defaultBookingValuation } = useDefaultBookingValuationStream()
  const realtyStream = getRealtyStream(invoice.client)
  const defaultRealtyBookings = realtyStream.data?.realties.first()
  const realtySelection = realtyBookings || defaultRealtyBookings
  realtyStream?.data?.realties?.forEach((r) =>
    console.log("realty:", r.realty.name, { archived: r.realty.archived })
  )
  const [statusFilter, setStatusFilter] = useState<"cancel" | "normal">("normal")
  useEffect(() => {
    if (!shouldSave || !realtySelection || !prefs) {
      return
    }
    setShouldSave(false)
    const newBookingIds = new Set<string>(selection.map((b) => b.id))
    const bookings = invoice.bookings.concat(
      realtySelection.bookings
        .filter((b) => newBookingIds.has(b.id))
        .map((b) => {
          const { realty } = realtySelection
          const { client } = invoice
          const valuation = be(defaultBookingValuation)
          return toBookingComposite(
            {
              booking: b,
              valuation,
              context: createComputationContext(
                client,
                realty,
                prefs,
                b,
                valuation.netIncome.codeVersion || 0
              ),
              realty: realtySelection.realty,
            },
            bookingCompositeMeta
          )
        })
    )
    updateInvoice(invoice, {
      ...invoice,
      bookings,
    }).finally(() => {
      onSave()
    })
  }, [shouldSave, realtySelection, prefs])

  if (
    !isReady(realtyStream) ||
    !invoice ||
    !defaultRealtyBookings ||
    !realtySelection ||
    !prefs ||
    !defaultBookingValuation
  ) {
    console.log("invoice-select-bookings not ready; 1 or more of these are falsey:", {
      realtyStream,
      invoice,
      defaultRealtyBookings,
      realtySelection,
      prefs,
      defaultValuation: defaultBookingValuation,
    })
  }
  const onSaveClick = (selection: readonly Booking[]) => {
    setSelection(selection)
    setShouldSave(true)
  }
  const onCancelClick = () => {
    onCancel()
  }
  const bookings = (realtySelection?.bookings || [])
    .filter((b) => {
      // this view is for selecting new bookings to add, not toggling existing ones
      return persistedSelection.map((b) => b.id).indexOf(b.id) < 0
    })
    .filter((b) => (statusFilter === "cancel") === isCancellation(b))
  const realtiesBelonging = (realtyStream.data?.realties || []).filter(
    (r) => r.client?.id === invoice.client.id
  )
  const showCancellations = () => {
    setStatusFilter("normal")
  }
  const hideCancellations = () => {
    setStatusFilter("cancel")
  }
  console.log({
    startDate: invoice.intendedStartOfBookings,
    endDate: invoice.intendedEndOfBookings,
  })

  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={stylez.zero} />
      <AccordionDetails>
        {!isReady(realtyStream) ||
        !invoice ||
        !defaultRealtyBookings ||
        !realtySelection ||
        !prefs ||
        !defaultBookingValuation ? (
            <Gv>
              <LinearProgress variant="indeterminate" />
            </Gv>
          ) : (
            <Gv>
              {realtiesBelonging.length > 1 && (
                <Autocomplete
                  renderInput={(props) => (
                    <TextField {...props} label={"Property"} variant={"outlined"} />
                  )}
                  options={[...realtiesBelonging]}
                  getOptionLabel={(r) => r.realty.name}
                  isOptionEqualToValue={(r) => r.realty.id === realtySelection.realty.id}
                  blurOnSelect
                  value={realtySelection}
                  onChange={(_, value) => setRealtyBookings(value)}
                  disableClearable
                />
              )}
              <Gh>
                <FormControl component="fieldset">
                  <RadioGroup row>
                    <FormControlLabel
                      control={
                        <Radio onClick={showCancellations} checked={statusFilter === "normal"} />
                      }
                      label={"Non-Cancellations"}
                    />
                    <FormControlLabel
                      control={
                        <Radio onClick={hideCancellations} checked={statusFilter === "cancel"} />
                      }
                      label={"Cancellations"}
                    />
                  </RadioGroup>
                </FormControl>
              </Gh>
              <EntitySelectByDate
                filterOn={"start"}
                initStartDate={invoice.intendedStartOfBookings}
                initEndDate={invoice.intendedEndOfBookings}
                meta={BookingRenderMeta.builder()
                  .withRender("status", (s, booking) =>
                    isCancellation(booking)
                      ? "Canceled"
                      : toSentenceCase(s.toLocaleLowerCase().replaceAll("_", " "))
                  )
                  .build()}
                fields={["range", "guest", "status"]}
                entities={bookings}
                onSave={onSaveClick}
                onCancel={onCancelClick}
                isSaving={shouldSave}
                verb={persistedSelection.length ? "add" : "include"}
                obscured={!show}
              />
            </Gv>
          )}
      </AccordionDetails>
    </Accordion>
  )
}

export default InvoiceSelectBookings
