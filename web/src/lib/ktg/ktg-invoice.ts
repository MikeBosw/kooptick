import { MissingEntity } from "../../entity/entity"
import Arrays from "../arrays"
import InvoiceComposite from "../../entity/invoice-composite"
import { KooptianInvoices } from "../data/invoice-ops"

Arrays.extend()

export const getInvoice = (
  data: KooptianInvoices,
  id: string
): InvoiceComposite | MissingEntity => {
  return data.invoices.find((i) => i?.id === id) || "client"
}

export const getInvoices = (data: KooptianInvoices): ReadonlyArray<InvoiceComposite> => {
  return data.invoices
}
