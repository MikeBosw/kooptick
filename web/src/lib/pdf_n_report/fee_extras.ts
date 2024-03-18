import { BookingNamedFee } from "../../entity/booking-valuation"
import { taxesFeeForPdfAndQuickBooks } from "../invoice/booking-computation"

// We don't include this in the booking valuation formula by default because it's not used by the UX
// and I see some performance issues that may be related to computation of fees.
let TAXES_FOR_PDF_FEE: BookingNamedFee

const setTaxesForPdfFee = (taxes: BookingNamedFee): void => {
  TAXES_FOR_PDF_FEE = taxes
}

export const getTaxesFeeForPdfOrQuickBooks = (): BookingNamedFee => {
  if (TAXES_FOR_PDF_FEE === undefined) {
    // for the life of me I don't know why, maybe this is necessary to avoid a circular dependency.
    // but when we initialized TAXES_FOR_PDF_FEE in the global scope, Netlify build failed, even
    // though local *production-mode* build succeeded.
    setTaxesForPdfFee(taxesFeeForPdfAndQuickBooks())
  }
  return TAXES_FOR_PDF_FEE
}
