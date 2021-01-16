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
}> = ({ entity: booking, invoice }) => {
  const updateBookingValuation = useUpdateBookingValuation()
  const [isUpdating, setIsUpdating] = useState(false)

  const { defaultBookingValuation } = invoice
  const { valuation } = booking
  const reset = () => {
    setIsUpdating(true)
    updateBookingValuation(
      bookingValuationCopy(
        valuation,
        {
          ...defaultBookingValuation,
          id: valuation.id,
          isDefault: false,
        },
        true,
        "placeholder"
      )
    ).finally(() => {
      setIsUpdating(false)
    })
  }
  const valuationsDoSameThing = bookingValuationsDoSameThing(valuation, defaultBookingValuation)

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
