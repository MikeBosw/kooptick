import React, { useState } from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import BookingValuation from "../../../../entity/booking-valuation"
import { Typography } from "@material-ui/core"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import { centsToDollarString } from "../../../../lib/money/money"
import { computeNetFeeCents, computePayoutCents } from "../../../../lib/invoice/invoice-computation"
import { be } from "../../../../lib/nulls"
import { makeStyles } from "@material-ui/core/styles"
import BookingComposite from "../../../../entity/booking-composite"
import BookingCompositeRenderMeta from "../../../entity-render/booking-composite-render"

const useStyles = makeStyles(() => ({
  noHeight: {},
}))

const InvoiceViewBookings: React.FunctionComponent<{
  entity: InvoiceComposite
  onEdit: (b: BookingComposite) => void
}> = ({ entity: invoice, onEdit }) => {
  const classes = useStyles()
  const [waiting, setWaiting] = useState(false)
  const updateInvoice = useUpdateInvoice()

  console.log("booking view bookings:", invoice?.bookings)

  const valuationByBookingId = new Map<string, BookingValuation>(
    invoice.bookings.map((b) => [b.booking.id, b.valuation])
  )
  if (!invoice.bookings.length) {
    return <Typography>No bookings selected yet.</Typography>
  }
  const onEditClick = (b: BookingComposite) => onEdit(b)
  const onDeleteClick = (deleted: BookingComposite) => {
    const next: InvoiceComposite = {
      ...invoice,
      bookings: invoice.bookings.filter((b) => b.booking.id !== deleted.id),
    }
    setWaiting(true)
    updateInvoice(invoice, next).finally(() => setWaiting(false))
  }

  const meta = BookingCompositeRenderMeta.builder()
    .withRender("bookingCostCents", (r, b) =>
      centsToDollarString(computePayoutCents(b, be(valuationByBookingId.get(b.id))))
    )
    .withRender("feeCentsByName", (f, b) =>
      centsToDollarString(computeNetFeeCents(b, be(valuationByBookingId.get(b.id))))
    )
    .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase().split(" ")[0])
    .build()
  return (
    <Gv>
      <EntityView<BookingComposite, InvoiceComposite>
        useStream={() => {
          return { data: invoice, loading: false }
        }}
        fields={["range", "bookingCostCents", "feeCentsByName", "status"]}
        meta={meta}
        getEntities={() =>
          invoice.bookings.map((b) => ({
            ...b.booking,
            meta,
            valuation: b.valuation,
            kind: "bookingComposite",
          }))
        }
        embed
        onRowClick={() => {
          // do nothing here
        }}
        tableProps={{
          tableBodyClass: classes.noHeight,
          dense: true,
          disabled: waiting,
          onEditClick,
          onDeleteClick,
        }}
      />
    </Gv>
  )
}

export default InvoiceViewBookings
