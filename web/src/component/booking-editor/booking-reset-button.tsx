import React, { useState } from "react"
import BookingComposite from "../../entity/booking-composite"
import ContainedTextButton from "../contained-text-button"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import Client from "../../entity/client"
import {
  bookingValuationCopy,
  bookingValuationsDoSameThing,
} from "../../lib/invoice/booking-computation"
import InvoiceComposite from "../../entity/invoice-composite"

const BookingResetButton: React.FunctionComponent<{
  entity: BookingComposite
  client: Client
  invoice: InvoiceComposite
}> = ({ entity: booking }) => {
  const updateBookingValuation = useUpdateBookingValuation()
  const [isUpdating, setIsUpdating] = useState(false)
  const [originalValuation] = useState(booking.valuation)

  const { valuation } = booking
  const reset = () => {
    setIsUpdating(true)
    updateBookingValuation(
      bookingValuationCopy(
        valuation,
        {
          ...originalValuation,
          id: valuation.id,
          isDefault: false,
        },
        "skipValidation",
        "placeholder"
      )
    ).finally(() => {
      setIsUpdating(false)
    })
  }
  const valuationsDoSameThing = bookingValuationsDoSameThing(valuation, originalValuation)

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
