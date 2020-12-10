import React from "react"
import Gh from "../../../grid/gh"
import Gv from "../../../grid/gv"
import { computeNamedFees } from "../../../../lib/invoice/invoice-computation"
import { centsToDollarString } from "../../../../lib/money/money"
import { PAYOUT } from "../../../../lib/invoice/booking-computation"
import { be } from "../../../../lib/nulls"
import { pluralizeFee } from "../../../../entity/booking-valuation"
import InvoiceComposite from "../../../../entity/invoice-composite"

const InvoiceSummary: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity: invoice,
}) => {
  console.log("summary bookings:", invoice?.bookings)
  const clientGets = invoice && invoice.valuation.formula.direction === "chargeback" ? "-" : ""
  const kooptianGets = invoice && invoice.valuation.formula.direction === "chargeback" ? "" : "-"
  return (
    <Gv>
      {invoice && (
        <Gh>
          <div>
            {clientGets}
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
                <div>
                  {kooptianGets}
                  {centsToDollarString(cents)}
                </div>
                <div>{pluralizeFee(fee)}</div>
              </Gh>
            )
          })}
    </Gv>
  )
}

export default InvoiceSummary
