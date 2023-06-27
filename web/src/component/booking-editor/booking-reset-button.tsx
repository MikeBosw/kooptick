import React, { useState } from "react"
import BookingComposite from "../../entity/booking-composite"
import ContainedTextButton from "../contained-text-button"
import {
  useDefaultBookingValuationStream,
  useUpdateBookingValuation,
} from "../../lib/data/booking-valuation-ops"
import Client from "../../entity/client"
import {
  bookingValuationCopy,
  bookingValuationsDoSameThing,
  cloneValuationForOverriding,
} from "../../lib/invoice/booking-computation"
import InvoiceComposite from "../../entity/invoice-composite"
import { useUpdateInvoice } from "../../lib/data/invoice-ops"

const BookingResetButton: React.FunctionComponent<{
  entity: BookingComposite
  client: Client
  invoice: InvoiceComposite
}> = ({ entity: booking, invoice }) => {
  const updateBookingValuation = useUpdateBookingValuation()
  const [isUpdating, setIsUpdating] = useState(false)
  const { data: defaultBookingValuation } = useDefaultBookingValuationStream()
  const updateInvoice = useUpdateInvoice()

  if (!defaultBookingValuation) {
    return <span />
  }
  console.log({ defaultBookingValuation })
  const { valuation } = booking
  const reset = () => {
    setIsUpdating(true)
    const doPersist = async () => {
      const newValuation = await updateBookingValuation(
        cloneValuationForOverriding(
          {
            ...booking,
            valuation: bookingValuationCopy(
              valuation,
              {
                ...defaultBookingValuation,
                isDefault: false,
                netIncome: {
                  ...defaultBookingValuation.netIncome,
                  codeVersion: defaultBookingValuation.netIncome.codeVersion || 0,
                },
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
        bookings: invoice.bookings.map((old) =>
          old.id === booking.id ? { ...booking, valuation: newValuation } : old
        ),
      })
    }
    doPersist().finally(() => {
      setIsUpdating(false)
    })
  }
  const valuationsDoSameThing = bookingValuationsDoSameThing(
    valuation,
    defaultBookingValuation,
    booking
  )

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
