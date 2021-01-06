import React, { useState } from "react"
import BookingComposite from "../../entity/booking-composite"
import ContainedTextButton from "../contained-text-button"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import Client from "../../entity/client"
import {
  bookingValuationCopy,
  bookingValuationsDoSameThing,
} from "../../lib/invoice/booking-computation"

const BookingResetButton: React.FunctionComponent<{ entity: BookingComposite; client: Client }> = ({
  entity: booking,
  client,
}) => {
  const updateBookingValuation = useUpdateBookingValuation()
  const valuationStore = useValuationStore()
  const { data: clientValuation } = valuationStore.getOrCreateBookingValuationForClient(client)
  const [isUpdating, setIsUpdating] = useState(false)

  if (!clientValuation) {
    return <span />
  }
  const reset = () => {
    setIsUpdating(true)
    updateBookingValuation(
      bookingValuationCopy(
        booking.valuation,
        {
          ...clientValuation,
          id: booking.valuation.id,
          isDefault: false,
        },
        true,
        "placeholder"
      )
    ).finally(() => {
      setIsUpdating(false)
    })
  }
  const valuationsDoSameThing = bookingValuationsDoSameThing(booking.valuation, clientValuation)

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
