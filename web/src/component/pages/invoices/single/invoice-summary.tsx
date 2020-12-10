import React from "react"
import { useInvoices } from "../../../../lib/data/invoice-ops"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import Gh from "../../../grid/gh"
import Gv from "../../../grid/gv"
import { computeNamedFees } from "../../../../lib/invoice/invoice-computation"
import { centsToDollarString } from "../../../../lib/money/money"

const InvoiceSummary: React.FunctionComponent<{ invoiceId: string }> = ({ invoiceId }) => {
  const { data, loading } = useInvoices()
  useLoadingEffect("invoice-summary", loading, [loading])
  const invoice = data?.invoices.find((i) => i.id === invoiceId)
  return (
    <Gv>
      {invoice &&
        computeNamedFees(invoice)
          .filter(({ fee }) => {
            return !fee.advanced && !fee.omitFromIncomeExplanation
          })
          .map(({ fee, cents }) => {
            return (
              <Gh key={fee.getId()}>
                <div>{centsToDollarString(cents)}</div>
                <div>{fee.displayName}</div>
              </Gh>
            )
          })}
    </Gv>
  )
}

export default InvoiceSummary
