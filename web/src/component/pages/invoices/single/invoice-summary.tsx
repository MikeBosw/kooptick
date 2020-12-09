import React from "react"
import { useInvoices } from "../../../../lib/data/invoice-ops"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import Gh from "../../../grid/gh"
import Gv from "../../../grid/gv"

const InvoiceSummary: React.FunctionComponent<{ invoiceId: string }> = ({ invoiceId }) => {
  const { data, loading } = useInvoices()
  useLoadingEffect("invoice-summary", loading, [loading])
  const invoice = data?.invoices.find((i) => i.id === invoiceId)
  return (
    <Gv>
      <Gh>{`REDO: ${invoice?.name || "invoice"} fees, subtotal.`}</Gh>
    </Gv>
  )
}

export default InvoiceSummary
