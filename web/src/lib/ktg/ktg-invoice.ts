import { missing, MissingEntity } from "../../entity/entity"
import Arrays from "../arrays"
import InvoiceComposite, { InvoiceCompositeMeta } from "../../entity/invoice-composite"
import { KooptianInvoices } from "../data/invoice-ops"

Arrays.extend()

export const getInvoice = (
  data: KooptianInvoices,
  id: string
): InvoiceComposite | MissingEntity<InvoiceComposite> => {
  return data.invoices.find((i) => i?.id === id) || missing(InvoiceCompositeMeta)
}

export const getInvoices = (data: KooptianInvoices): ReadonlyArray<InvoiceComposite> => {
  return data.invoices
}
