import Booking, { SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import BookingValuation from "../../entity/booking-valuation"
import { InvoiceValuation, InvoiceValuationFormula } from "../../entity/invoice-valuation"

type Id = { readonly id: string | null }

class InvoiceValuationImpl implements InvoiceValuation {
  public readonly id: string
  public readonly formula: InvoiceValuationFormula
  public readonly isDefault: boolean

  constructor(id: Id, defaultness: "default" | "non-default", formula: InvoiceValuationFormula) {
    this.id = id.id || ""
    this.formula = formula
    this.isDefault = defaultness === "default"
  }
}

export const createInvoiceValuation = (
  id: string,
  formula: InvoiceValuationFormula,
  defaultness: "default" | "non-default"
): InvoiceValuation => {
  return new InvoiceValuationImpl({ id }, defaultness, formula)
}

export const createInvoiceValuationDefault = (): InvoiceValuation => {
  return new InvoiceValuationImpl({ id: null }, "default", {
    expression: "(booking_income * 0.8) - one_time_fees",
    direction: "payout",
  })
}

export const computeRevenueCents = (booking: Booking): number => {
  return booking.revenueCents - (booking.feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0)
}

export const computeFees = (
  fees: ReadonlyMap<string, number>,
  booking: Booking,
  valuation: BookingValuation
): number => {
  return computeRevenueCents(booking) - valuation.computeIncomeCents(booking)
}
