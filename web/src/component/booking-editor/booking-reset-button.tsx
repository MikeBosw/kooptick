import React from "react"
import BookingComposite from "../../entity/booking-composite"
import ContainedTextButton from "../contained-text-button"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import Client from "../../entity/client"

const BookingResetButton: React.FunctionComponent<{ entity: BookingComposite; client: Client }> = ({
  entity: booking,
  client,
}) => {
  const updateBookingValuation = useUpdateBookingValuation()
  const valuationStore = useValuationStore()
  const kooptianValuation = valuationStore.getOrCreateBookingDefault()
  const clientValuation = valuationStore.getOrCreateBookingValuationForClient(client)

  const reset = () => undefined

  return (
    <ContainedTextButton disabled={true} color={"secondary"} onClick={reset}>
      Reset
    </ContainedTextButton>
  )
}
export default BookingResetButton
