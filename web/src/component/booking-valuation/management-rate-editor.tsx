import React from "react"
import BookingValuation, { KooptianFee } from "../../entity/booking-valuation"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"
import { be } from "../../lib/nulls"
import { MANAGEMENT_RATE } from "../../lib/invoice/booking-computation"
import TextFieldWithActions from "../text-field-with-actions/text-field-with-actions"
import { NUMBER_WITH_HUNDREDTHS } from "../../lib/text/text"

const ManagementRateEditor: React.FunctionComponent<{
  valuation: BookingValuation
  onValuationUpdated: (v: BookingValuation) => Promise<unknown>
  startInEditModeAndGrabFocus?: boolean
}> = ({ valuation, onValuationUpdated, startInEditModeAndGrabFocus }) => {
  const updateValuation = useUpdateBookingValuation()
  const managementRateAsFee = be(
    valuation.namedFees.find((f) => f.getId() === MANAGEMENT_RATE)
  ) as KooptianFee
  return (
    <TextFieldWithActions
      context={null}
      startInEditModeAndGrabFocus={startInEditModeAndGrabFocus}
      weeButtons={true}
      label={"Management Rate"}
      defaultValue={`${managementRateAsFee.expression}`}
      onSave={async (r) => {
        const newManagementRate = Number(r)
        if (isNaN(newManagementRate)) {
          throw new Error("Must be numeric.")
        }
        if (!valuation) {
          return
        }
        if (newManagementRate === Number(managementRateAsFee.expression)) {
          return
        }
        const newValuation = await updateValuation(
          valuation.withRevisedFee(managementRateAsFee, {
            amount: `${newManagementRate}`,
            displayName: managementRateAsFee.displayName,
          })
        )
        await onValuationUpdated(newValuation)
      }}
      render={{
        allowInput: (s) => !!s.match(NUMBER_WITH_HUNDREDTHS),
        valueToRendering: (s) => `${Math.round(Number(s) * 10000) / 100}`,
        renderingToValue: (s) => `${Number(s) / 100}`,
      }}
      textFieldProps={{
        adornWithPercent: true,
        numeric: true,
      }}
    />
  )
}

export default ManagementRateEditor
