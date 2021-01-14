import React, { useState } from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import { FormHelperText, Typography } from "@material-ui/core"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import { makeStyles, Theme } from "@material-ui/core/styles"
import BookingComposite, { asBookingComposite } from "../../../../entity/booking-composite"
import BookingCompositeRenderMeta from "../../../entity-render/booking-composite-render"
import Gh from "../../../grid/gh"
import { CLEANING_FEE } from "../../../../lib/invoice/booking-computation"
import { Warning } from "@material-ui/icons"
import Announce from "../../../announce/announce"

const useStyles = makeStyles((theme: Theme) => ({
  noHeight: {},
  bookingTableContainer: {
    width: "100%",
    maxWidth: theme.spacing() * 70,
  },
  cancelWarningIcon: { paddingTop: theme.spacing() * 0.5, color: theme.palette.warning.dark },
}))

const InvoiceViewBookings: React.FunctionComponent<{
  entity: InvoiceComposite
  onEdit: (b: BookingComposite) => void
  actionsDisabled?: boolean
}> = ({ entity: invoice, onEdit, actionsDisabled }) => {
  const classes = useStyles()
  const [waiting, setWaiting] = useState(false)
  const updateInvoice = useUpdateInvoice()
  const [showCancelWarning, setShowCancelWarning] = useState(false)

  if (!invoice.bookings.length) {
    return <Typography>No bookings selected yet.</Typography>
  }
  const onEditClick = (b: BookingComposite) => onEdit && onEdit(b)
  const onDeleteClick = (deleted: BookingComposite) => {
    const next: InvoiceComposite = {
      ...invoice,
      bookings: invoice.bookings.filter((b) => b.booking.id !== deleted.id),
    }
    setWaiting(true)
    updateInvoice(invoice, next).finally(() => setWaiting(false))
  }

  const meta = BookingCompositeRenderMeta.builder()
    .withRender("status", (s) => {
      if (`${s}`.toLowerCase().indexOf("cancel") < 0) {
        return s.replaceAll("_", " ").toLowerCase().split(" ")[0]
      }
      return (
        <Gh>
          Canceled{" "}
          <Warning
            onClick={() => setShowCancelWarning(true)}
            className={classes.cancelWarningIcon}
          />
        </Gh>
      )
    })
    .build()
  return (
    <Gv>
      <Announce
        warning
        open={showCancelWarning}
        title={"Review Cancellations"}
        onClose={() => setShowCancelWarning(false)}
      >
        {"You may need to edit this booking."}
        {"The booking appears to be a cancellation."}
        {"Hostfully's payment info is likely incomplete."}
      </Announce>
      <Gh>
        <div className={classes.bookingTableContainer}>
          <EntityView<BookingComposite, InvoiceComposite>
            useStream={() => {
              return { data: invoice, loading: false }
            }}
            fields={["range", "bookingCostCents", "feeCentsByName", "status"]}
            meta={meta}
            getEntities={() => invoice.bookings.map((b) => asBookingComposite(b, meta))}
            embed
            onRowClick={(b) => {
              console.log(b)
              console.log(b.valuation.computeFeeCents(CLEANING_FEE, b, b.context))
            }}
            tableProps={{
              tableBodyClass: classes.noHeight,
              dense: true,
              disabled: waiting,
              actionsDisabled,
              onEditClick,
              onDeleteClick,
            }}
          />
        </div>
      </Gh>
    </Gv>
  )
}

export default InvoiceViewBookings
