import { createInvoiceValuation } from "../../invoice/invoice-computation"
import { InvoiceValuation } from "../../../entity/invoice-valuation"
import { InvoiceValuation as InvoiceValuationKtg } from "../../../generated/graphql"

type InvoiceValuationFromKtg = Pick<InvoiceValuationKtg, "id" | "formula" | "isDefault">

export const invoiceValuationFromKtg = (valuation: InvoiceValuationFromKtg): InvoiceValuation => {
  return createInvoiceValuation(
    valuation.id,
    valuation.formula,
    valuation.isDefault ? "default" : "non-default"
  )
}
