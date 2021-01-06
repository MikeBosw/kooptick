import { MissingEntity } from "../../entity/entity"
import Arrays from "../arrays"
import InvoiceComposite, { InvoiceCompositeMeta } from "../../entity/invoice-composite"
import { KooptianInvoices } from "../data/invoice-ops"
import BookingComposite, {
  asBookingComposite,
  BookingCompositeMeta,
} from "../../entity/booking-composite"
import BookingCompositeRenderMeta from "../../component/entity-render/booking-composite-render"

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
    ?.bookings.find((b) => b.booking.id === bookingId)
  if (!entity) {
    return BookingCompositeMeta.missing()
  }
  return asBookingComposite(entity, BookingCompositeRenderMeta.create())
}

export const getInvoices = (data: KooptianInvoices): ReadonlyArray<InvoiceComposite> => {
  return data.invoices
}
