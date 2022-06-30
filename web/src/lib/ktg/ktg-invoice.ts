import Arrays from "../arrays"
import { KooptianInvoiceStubs } from "../data/invoice-ops"
import InvoiceStub from "../../entity/invoice-stub"

Arrays.extend()

export const getInvoices = (data: KooptianInvoiceStubs): ReadonlyArray<InvoiceStub> => {
  return data.invoices
}
