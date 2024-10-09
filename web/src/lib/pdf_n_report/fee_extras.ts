import { BookingNamedFee } from "../../entity/booking-valuation"
import { taxesFeeForPdfAndQuickBooks } from "../invoice/booking-computation"

// We don't include this in the booking valuation formula by default because it's not used by the UX
// and I see some performance issues that may be related to computation of fees.
const TAXES_FOR_PDF_FEE_BY_VERSION: Map<number, BookingNamedFee> = new Map()

const setTaxesForPdfFee = (taxes: BookingNamedFee, codeVersion: number): void => {
  TAXES_FOR_PDF_FEE_BY_VERSION.set(codeVersion, taxes)
}

export const getTaxesFeeForPdfOrQuickBooks = (codeVersion: number): BookingNamedFee => {
  const cached = TAXES_FOR_PDF_FEE_BY_VERSION.get(codeVersion)
  const taxesForPdfFee = cached || taxesFeeForPdfAndQuickBooks(codeVersion)
  if (cached === undefined) {
    // for the life of me I don't know why, maybe this is necessary to avoid a circular dependency.
    // but when we initialized TAXES_FOR_PDF_FEE in the global scope, Netlify build failed, even
    // though local *production-mode* build succeeded.
    setTaxesForPdfFee(taxesForPdfFee, codeVersion)
  }
  return taxesForPdfFee
}
