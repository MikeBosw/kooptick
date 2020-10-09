import { Invoice as InvoiceKtg } from "../../../generated/graphql"
import Invoice, { InvoiceMeta } from "../../../entity/invoice"

export const invoiceFromKtg = (i: Pick<InvoiceKtg, "id" | "archived" | "name">): Invoice => ({
  ...i,
  kind: "invoice",
  meta: InvoiceMeta,
})
