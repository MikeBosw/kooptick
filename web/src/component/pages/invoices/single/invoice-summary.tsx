import React from "react"
import { useInvoices } from "../../../../lib/data/invoice-ops"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import Gh from "../../../grid/gh"
import Gv from "../../../grid/gv"
import { computeNamedFees } from "../../../../lib/invoice/invoice-computation"
import { centsToDollarString } from "../../../../lib/money/money"
import { PAYOUT } from "../../../../lib/invoice/booking-computation"
import { be } from "../../../../lib/nulls"
import { pluralizeFee } from "../../../../entity/booking-valuation"

const InvoiceSummary: React.FunctionComponent<{ invoiceId: string }> = ({ invoiceId }) => {
  const { data, loading } = useInvoices()
  useLoadingEffect("invoice-summary", loading, [loading])
  const invoice = data?.invoices.find((i) => i.id === invoiceId)
  return (
    <Gv>
      <Gh>
        <div style={{ width: "300px" }}>
          REDO THIS so that we choose sign (negative/positive) based on invoice valuation direction.
        </div>
      </Gh>
      {invoice && (
        <Gh>
          <div>
            {centsToDollarString(
              be(computeNamedFees(invoice).find((f) => f.fee.getId() === PAYOUT)).cents
            )}
          </div>
          <div>Bookings</div>
        </Gh>
      )}
      {invoice &&
        computeNamedFees(invoice)
          .filter(({ fee }) => {
            return !fee.advanced && !fee.omitFromIncomeExplanation
          })
          .map(({ fee, cents }) => {
            return (
              <Gh key={fee.getId()}>
                <div>-{centsToDollarString(cents)}</div>
                <div>{pluralizeFee(fee)}</div>
              </Gh>
            )
          })}
    </Gv>
  )
}

export default InvoiceSummary
