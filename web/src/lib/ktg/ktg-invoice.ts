import { MissingEntity } from "../../entity/entity"
import Arrays from "../arrays"
import InvoiceComposite, { InvoiceCompositeMeta } from "../../entity/invoice-composite"
import { KooptianInvoices } from "../data/invoice-ops"
import BookingComposite, { BookingCompositeMeta } from "../../entity/booking-composite"

Arrays.extend()

export const getInvoice = (
  data: KooptianInvoices,
  id: string
): InvoiceComposite | MissingEntity<InvoiceComposite> => {
  return data.invoices.find((i) => i?.id === id) || InvoiceCompositeMeta.missing()
}

export const getBooking = (
  data: KooptianInvoices,
  invoiceId: string,
  bookingId?: string
): BookingComposite | MissingEntity<BookingComposite> => {
  const entity = data.invoices
    .find((i) => i.id === invoiceId)
    ?.bookings.find((b) => b.id === bookingId)
  if (!entity) {
    return BookingCompositeMeta.missing()
  }
  return entity
}

export const getInvoices = (data: KooptianInvoices): ReadonlyArray<InvoiceComposite> => {
  return data.invoices
}
