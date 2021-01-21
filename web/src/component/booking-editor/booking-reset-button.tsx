import React, { useState } from "react"
import BookingComposite from "../../entity/booking-composite"
import ContainedTextButton from "../contained-text-button"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import Client from "../../entity/client"
import {
  bookingValuationCopy,
  bookingValuationsDoSameThing,
  cloneValuationWithHardCodedEditableFields,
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
        cloneValuationWithHardCodedEditableFields(
          {
            ...booking,
            valuation: bookingValuationCopy(
              valuation,
              {
                ...defaultValuation,
                isDefault: false,
              },
              "skipValidation",
              "placeholder"
            ),
          },
          valuation.id
        )
      )
      await updateInvoice(invoice, {
        ...invoice,
        bookings: invoice.bookings.map((b) => (b.id === booking.id ? booking : b)),
      })
    }
    doPersist().finally(() => {
      setIsUpdating(false)
    })
  }
  const valuationsDoSameThing = bookingValuationsDoSameThing(valuation, defaultValuation, booking)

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
