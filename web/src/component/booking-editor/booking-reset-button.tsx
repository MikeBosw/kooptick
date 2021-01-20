import React, { useState } from "react"
import BookingComposite, { asBooking } from "../../entity/booking-composite"
import ContainedTextButton from "../contained-text-button"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import Client from "../../entity/client"
import {
  bookingValuationCopy,
  bookingValuationsDoSameThing,
} from "../../lib/invoice/booking-computation"
import InvoiceComposite from "../../entity/invoice-composite"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import { useUpdateInvoice } from "../../lib/data/invoice-ops"

const BookingResetButton: React.FunctionComponent<{
  entity: BookingComposite
  client: Client
  invoice: InvoiceComposite
}> = ({ entity: booking, invoice }) => {
  const updateBookingValuation = useUpdateBookingValuation()
  const [isUpdating, setIsUpdating] = useState(false)
  const valuationStore = useValuationStore()
  const { data: defaultValuation } = valuationStore.getOrCreateBookingDefault()
  const updateInvoice = useUpdateInvoice()

  if (!defaultValuation) {
    return <span />
  }
  const { valuation } = booking
  const reset = () => {
    setIsUpdating(true)
    const doPersist = async () => {
      await updateBookingValuation(
        bookingValuationCopy(
          valuation,
          {
            ...defaultValuation,
            id: valuation.id,
            isDefault: false,
          },
          "skipValidation",
          "placeholder"
        )
      )
      await updateInvoice(invoice, {
        ...invoice,
        bookings: invoice.bookings.map((b) =>
          b.booking.id === booking.id
            ? {
              booking: asBooking(booking),
              context: booking.context,
              valuation: booking.valuation,
              realty: b.realty,
            }
            : b
        ),
      })
    }
    doPersist().finally(() => {
      setIsUpdating(false)
    })
  }
  const valuationsDoSameThing = bookingValuationsDoSameThing(valuation, defaultValuation)

  return (
    <ContainedTextButton
      disabled={isUpdating || valuationsDoSameThing}
      color={"secondary"}
      onClick={reset}
    >
      Reset
    </ContainedTextButton>
  )
}
export default BookingResetButton
