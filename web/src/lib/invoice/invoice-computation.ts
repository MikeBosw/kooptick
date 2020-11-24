import Booking, { SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import BookingValuation from "../../entity/booking-valuation"
import {
  InvoiceValuation,
  InvoiceValuationDefaults,
  InvoiceValuationFormula,
} from "../../entity/invoice-valuation"
import uuid4 from "../uuid4"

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

export const createInvoiceValuationDefaults = (): InvoiceValuationDefaults => {
  return {
    payout: new InvoiceValuationImpl({ id: uuid4() }, "default", {
      expression: "bookings * (1 - commission) - misc_fees",
      direction: "payout",
    }),
    chargeback: new InvoiceValuationImpl({ id: uuid4() }, "non-default", {
      expression: "bookings * commission + misc_fees",
      direction: "chargeback",
    }),
  }
}

export const computeBookingCostCents = (booking: Booking): number => {
  return booking.bookingCostCents - (booking.feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0)
}

export const computeFees = (
  fees: ReadonlyMap<string, number>,
  booking: Booking,
  valuation: BookingValuation
): number => {
  return computeBookingCostCents(booking) - valuation.computeIncomeCents(booking)
}
