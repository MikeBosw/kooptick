import React, { useState } from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import { Typography } from "@mui/material"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import { Theme } from "@mui/material/styles"
import makeStyles from "@mui/styles/makeStyles"
import BookingComposite from "../../../../entity/booking-composite"
import BookingCompositeRenderMeta from "../../../entity-render/booking-composite-render"
import Gh from "../../../grid/gh"
import {
  CLEANING_FEE,
  computeIncomeCents,
  getPlatform,
} from "../../../../lib/invoice/booking-computation"
import { Warning } from "@mui/icons-material"
import Announce from "../../../announce/announce"
import { isCancellation } from "../../../../entity/booking"
import { EntityField } from "../../../../entity/entity"
import { centsToMoneyString } from "../../../../lib/money/money"
import { renderStatus } from "../../../entity-render/booking-render"
import { useDefaultInvoiceCurrency } from "../../../../lib/data/i18n-ops"

const useStyles = makeStyles((theme: Theme) => ({
  noHeight: {},
  bookingTableContainer: {
    width: "100%",
    maxWidth: theme.spacing(95),
    marginLeft: theme.spacing(0.375),
  },
  cancelWarningIcon: { paddingTop: theme.spacing(0.5), color: theme.palette.warning.dark },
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
  const { data: currency } = useDefaultInvoiceCurrency()

  if (!currency) {
    return <Typography>Loading...</Typography>
  }
  if (!invoice.bookings.length) {
    return <Typography>No bookings selected yet.</Typography>
  }
  const onEditClick = (b: BookingComposite) => onEdit && onEdit(b)
  const onDeleteClick = (deleted: BookingComposite) => {
    const next: InvoiceComposite = {
      ...invoice,
      bookings: invoice.bookings.filter((b) => b.id !== deleted.id),
    }
    setWaiting(true)
    updateInvoice(invoice, next).finally(() => setWaiting(false))
  }

  const fields: readonly EntityField<BookingComposite>[] = (
    [
      "range",
      "guestPaymentCentsImaginary",
      "feeCentsByNameSigned",
      "context",
      "status",
    ] as readonly EntityField<BookingComposite>[]
  ).concat(new Set(invoice.bookings.map((b) => b.realty.id)).size > 1 ? ["realty"] : [])
  const meta = BookingCompositeRenderMeta.builder(currency)
    .withHeader("context", () => ({ value: "Owner", display: { align: "right" } }))
    .withRender("context", (ctx, b) =>
      centsToMoneyString(currency, computeIncomeCents(b, b.valuation, ctx))
    )
    .withHeader("status", () => ({ value: "Status", display: { align: "right" } }))
    .withRender("status", (s, booking) => {
      if (!isCancellation(booking)) {
        return (
          <Gh right>
            <div style={{ marginRight: "10px" }}>{renderStatus(booking, booking.status)}</div>
          </Gh>
        )
      }
      return (
        <Gh right>
          <Warning
            onClick={() => setShowCancelWarning(true)}
            className={classes.cancelWarningIcon}
          />
          <div style={{ marginRight: "10px" }}>{renderStatus(booking, booking.status)}</div>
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
        {"It appears to be a cancellation."}
        {"Hostfully might not have all the payment info."}
      </Announce>
      <Gh>
        <div className={classes.bookingTableContainer}>
          <EntityView<BookingComposite, InvoiceComposite>
            useStream={() => {
              return { data: invoice, loading: false }
            }}
            fields={fields}
            meta={meta}
            getEntities={() => invoice.bookings}
            embed
            onRowClick={(b) => {
              console.log({
                booking: b,
                platform: getPlatform(b, b.valuation.netIncome.codeVersion || 0),
              })
              console.log({ valuation: b.valuation.computeFeeCents(CLEANING_FEE, b, b.context) })
              if (typeof window !== "undefined") {
                const globals = window as { booking?: unknown }
                globals.booking = b
              }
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
