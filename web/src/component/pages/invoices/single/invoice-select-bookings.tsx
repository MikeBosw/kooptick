import React, { useEffect, useState } from "react"
import { RealtyBookings, useRealtyStream } from "../../../../lib/data/realty-ops"
import { useInvoices, useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import Booking from "../../../../entity/booking"
import { be } from "../../../../lib/nulls"
import { isReady } from "../../../../lib/ktg/ktg"
import Accordion from "@material-ui/core/Accordion"
import { AccordionDetails, AccordionSummary, TextField } from "@material-ui/core"
import EntitySelectByDate from "../../../entity-view/entity-select-by-date"
import BookingRenderMeta from "../../../entity-render/booking-render"
import stylez from "../../../../styles/Common.module.css"
import Arrays from "../../../../lib/arrays"
import Gv from "../../../grid/gv"
import { Autocomplete } from "@material-ui/lab"
import { getFallbackCleaningFeeCents } from "../../../../lib/invoice/booking-computation"
import { getCleaningFeeCents } from "../../../../entity/realty-composite"

Arrays.extend()

const InvoiceSelectBookings: React.FunctionComponent<{
  show: boolean
  onSave: () => void
  onCancel: () => void
  invoiceId: string
}> = ({ show, invoiceId, onSave, onCancel }) => {
  const realtyStream = useRealtyStream()
  const invoiceStream = useInvoices()
  const updateInvoice = useUpdateInvoice()
  const invoiceMaybe = invoiceStream.data?.invoices.find((i) => i.id === invoiceId)
  const persistedSelection = invoiceMaybe?.bookings.map((b) => b.booking) || []
  const [selection, setSelection] = useState<readonly Booking[]>(persistedSelection)
  const [shouldSave, setShouldSave] = useState(false)
  const [realtyBookings, setRealtyBookings] = useState<RealtyBookings>()
  const defaultRealtyBookings = realtyStream.data?.realties
    .filter((r) => r.client?.id === invoiceMaybe?.client.id)
    .first()
  const realtySelection = realtyBookings || defaultRealtyBookings
  useEffect(() => {
    if (!shouldSave) {
      return
    }
    const newBookingIds = new Set<string>(selection.map((b) => b.id))
    const bookings = invoice.bookings.concat(
      be(realtySelection)
        .bookings.filter((b) => newBookingIds.has(b.id))
        .map((b) => ({
          booking: b,
          valuation: invoice.defaultBookingValuation,
          context: {
            cleaningFeeCents:
              getCleaningFeeCents(be(realtySelection).realty) ||
              getFallbackCleaningFeeCents(invoice.defaultBookingValuation),
          },
        }))
    )
    updateInvoice(invoice, {
      ...invoice,
      bookings,
    }).finally(() => {
      setShouldSave(false)
      onSave()
    })
  }, [shouldSave])

  if (
    !isReady(realtyStream) ||
    !isReady(invoiceStream) ||
    !invoiceMaybe ||
    !defaultRealtyBookings ||
    !realtySelection
  ) {
    console.log("not ready:", {
      realtyStream,
      invoiceStream,
      invoiceMaybe,
      defaultRealtyBookings,
      realtySelection,
    })
    return <span />
  }
  const invoice = be(invoiceMaybe)
  const onSaveClick = (selection: readonly Booking[]) => {
    setSelection(selection)
    setShouldSave(true)
  }
  const onCancelClick = () => {
    onCancel()
  }
  const bookings = realtySelection.bookings.filter((b) => {
    // this view is for selecting new bookings to add, not toggling existing ones
    return persistedSelection.map((b) => b.id).indexOf(b.id) < 0
  })
  const realtiesBelonging = realtyStream.data.realties.filter(
    (r) => r.client?.id === invoice.client.id
  )
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={stylez.zero} />
      <AccordionDetails>
        <Gv>
          {realtiesBelonging.length > 1 && (
            <Autocomplete
              renderInput={(props) => (
                <TextField {...props} label={"Property"} variant={"outlined"} />
              )}
              options={[...realtiesBelonging]}
              getOptionLabel={(r) => r.realty.name}
              getOptionSelected={(r) => r.realty.id === realtySelection.realty.id}
              blurOnSelect
              value={realtySelection}
              onChange={(_, value) => setRealtyBookings(value)}
              disableClearable
            />
          )}
          <EntitySelectByDate
            meta={BookingRenderMeta.builder()
              .withRender("status", (s) => (s.toLowerCase().startsWith("cancel") ? "Canceled" : ""))
              .withHeader("status", () => " ")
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
      </AccordionDetails>
    </Accordion>
  )
}

export default InvoiceSelectBookings
