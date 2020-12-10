import Booking, { SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import BookingValuation, { BookingNamedFee } from "../../entity/booking-valuation"
import {
  InvoiceValuation,
  InvoiceValuationDefaults,
  InvoiceValuationFormula,
} from "../../entity/invoice-valuation"
import uuid4 from "../uuid4"
import InvoiceComposite from "../../entity/invoice-composite"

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
    disbursement: new InvoiceValuationImpl({ id: uuid4() }, "default", {
      expression: "income - adjustments",
      direction: "disbursement",
    }),
    chargeback: new InvoiceValuationImpl({ id: uuid4() }, "non-default", {
      expression: "fees + adjustments",
      direction: "chargeback",
    }),
  }
}

export const computeBookingCostCents = (booking: Booking): number => {
  return booking.bookingCostCents - (booking.feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0)
}

export const computeNetFeeCents = (booking: Booking, valuation: BookingValuation): number => {
  return computeBookingCostCents(booking) - valuation.computeIncomeCents(booking)
}

export const computeNamedFees = (
  invoice: InvoiceComposite
): ReadonlyArray<{ name: string; cents: number }> => {
  invoice.bookings.map((b) => {
    const valuation = b.valuation || invoice.defaultBookingValuation
  })
}
