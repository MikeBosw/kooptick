import { BookingNamedFee } from "../../entity/booking-valuation"
import {
  InvoiceValuation,
  InvoiceValuationDefaults,
  InvoiceValuationFormula,
} from "../../entity/invoice-valuation"
import uuid4 from "../uuid4"
import InvoiceComposite from "../../entity/invoice-composite"
import { PAYOUT } from "./booking-computation"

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

function getNamedFeesInKindaOrder(invoice: InvoiceComposite) {
  const knownFeeIds = new Set<string>()
  const namedFees: BookingNamedFee[] = []
  invoice.bookings
    .flatMap((b) => b.valuation.namedFees)
    .forEach((f) => {
      if (knownFeeIds.has(f.getId())) {
        return
      }
      knownFeeIds.add(f.getId())
      namedFees.push(f)
    })
  return namedFees
}

const namedFeesByInvoice = new Map<string, ReadonlyArray<{ fee: BookingNamedFee; cents: number }>>()

export const computeNamedFees = (
  invoice: InvoiceComposite
): ReadonlyArray<{ fee: BookingNamedFee; cents: number }> => {
  const cached = namedFeesByInvoice.get(`${invoice.id}-${invoice.revision}`)
  if (cached) {
    return cached
  }
  const namedFees = getNamedFeesInKindaOrder(invoice)
  const result = namedFees.map((fee) => {
    const cents = invoice.bookings
      .map((b) => {
        return b.valuation.computeFeeCents(fee.getId(), b, b.context) || 0
      })
      .reduce((a, b) => a + b, 0)
    return { fee, cents: Math.round(cents) }
  })
  namedFeesByInvoice.set(`${invoice.id}-${invoice.revision}`, result)
  setTimeout(() => {
    namedFeesByInvoice.delete(`${invoice.id}-${invoice.revision}`)
  }, 30000)
  return result
}

export const computeInvoicePayoutCents = (invoice: InvoiceComposite): number => {
  return computeNamedFees(invoice).find((f) => f.fee.getId() === PAYOUT)?.cents || 0
}

export const computeInvoiceAmountCents = (invoice: InvoiceComposite): number => {
  const bookingIncome = invoice.bookings
    .map((b) => b.valuation.computeIncomeCents(b, b.context))
    .reduce((a, b) => a + b, 0)
  const activityAdjustments = invoice.activities.map((a) => a.costCents).reduce((a, b) => a + b, 0)
  const owedToClient = bookingIncome - activityAdjustments
  if (invoice.valuation.formula.direction === "disbursement") {
    return owedToClient
  } else {
    return computeInvoicePayoutCents(invoice) - owedToClient
  }
}
