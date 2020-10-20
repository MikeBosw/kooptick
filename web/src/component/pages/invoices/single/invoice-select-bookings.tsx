import React, { useEffect, useState } from "react"
import { useRealtyStream } from "../../../../lib/data/realty-ops"
import { useInvoiceStream, useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import Booking from "../../../../entity/booking"
import { be } from "../../../../lib/nulls"
import { DEFAULT_BOOKING_VALUATION } from "../../../../lib/invoice/booking-computation"
import { isReady } from "../../../../lib/ktg/ktg"
import Accordion from "@material-ui/core/Accordion"
import { AccordionDetails, AccordionSummary } from "@material-ui/core"
import EntitySelectByDate from "../../../entity-view/entity-select-by-date"
import { meta } from "../../../../entity/entity"
import BookingRenderMeta from "../../../entity-render/booking-render"
import stylez from "../../../../styles/Common.module.css"
import Arrays from "../../../../lib/arrays"

Arrays.extend()

const InvoiceSelectBookings: React.FunctionComponent<{
  show: boolean
  onSave: () => void
  onCancel: () => void
  invoiceId: string
}> = ({ show, invoiceId, onSave, onCancel }) => {
  const realtyStream = useRealtyStream()
  const invoiceStream = useInvoiceStream()
  const updateInvoice = useUpdateInvoice()
  const invoiceMaybe = invoiceStream.data?.invoices.find((i) => i.id === invoiceId)
  const persistedSelection = invoiceMaybe?.bookings.map((b) => b.booking) || []
  const [selection, setSelection] = useState<readonly Booking[]>(persistedSelection)
  const [shouldSave, setShouldSave] = useState(false)
  useEffect(() => {
    if (!shouldSave) {
      return
    }
    const newBookingIds = new Set<string>(selection.map((b) => b.id))
    const bookings = invoice.bookings.concat(
      be(realty)
        .bookings.filter((b) => newBookingIds.has(b.id))
        .map((b) => ({ booking: b, valuation: DEFAULT_BOOKING_VALUATION }))
    )
    updateInvoice(invoice, {
      ...invoice,
      bookings,
    }).finally(() => {
      setShouldSave(false)
      onSave()
    })
  }, [shouldSave])

  // TODO: make the realty selectable.
  const realty = realtyStream.data?.realties
    .filter((r) => r.client?.id === invoiceMaybe?.client.id)
    .first()
  if (!isReady(realtyStream) || !isReady(invoiceStream) || !invoiceMaybe || !realty) {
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
  const bookings = realty.bookings.filter((b) => {
    // this view is for selecting new bookings to add, not toggling existing ones
    return persistedSelection.map((b) => b.id).indexOf(b.id) < 0
  })
  console.log("zero style:", stylez.zero)
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={stylez.zero} />
      <AccordionDetails>
        <EntitySelectByDate
          meta={meta(BookingRenderMeta)
            .withRender("status", (s) => (s.toLowerCase().startsWith("cancel") ? "(Canceled)" : ""))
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
      </AccordionDetails>
    </Accordion>
  )
}

export default InvoiceSelectBookings
