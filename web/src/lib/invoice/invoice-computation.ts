import { BookingNamedFee } from "../../entity/booking-valuation"
import {
  InvoiceValuation,
  InvoiceValuationDefaults,
  InvoiceValuationFormula,
} from "../../entity/invoice-valuation"
import uuid4 from "../uuid4"
import InvoiceComposite from "../../entity/invoice-composite"
import { PAYOUT } from "./booking-computation"
import { AUTH0_BYPASS } from "../auth/auth-dev"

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
const netAmountByInvoice = new Map<string, number>()
const payoutByInvoice = new Map<string, number>()

const keyOf = (invoice: InvoiceComposite) => `${invoice.id}-${invoice.revision}`

const memoized =
  <T>(
    fn: (invoice: InvoiceComposite) => T,
    cache: Map<string, T>
  ): ((
    invoice: InvoiceComposite,
    options?: { forceInvalidate?: boolean; purgeAfterSeconds: number }
  ) => T) =>
    (
      invoice,
      { forceInvalidate, purgeAfterSeconds } = { forceInvalidate: false, purgeAfterSeconds: 31 }
    ) => {
      const key = keyOf(invoice)
      if (!forceInvalidate) {
        const cached = cache.get(key)
        if (cached !== undefined) {
          return cached
        }
      }
      const result = fn(invoice)
      cache.set(key, result)
      setTimeout(() => cache.delete(key), purgeAfterSeconds)
      return result
    }

const computeNamedFeesImpl = (
  invoice: InvoiceComposite
): ReadonlyArray<{ fee: BookingNamedFee; cents: number }> => {
  const namedFees = getNamedFeesInKindaOrder(invoice)
  return namedFees.map((fee) => {
    const cents = invoice.bookings
      .map((b) => {
        return b.valuation.computeFeeCents(fee.getId(), b, b.context) || 0
      })
      .reduce((a, b) => a + b, 0)
    return { fee, cents }
  })
}

const computeInvoicePayoutCentsImpl = (invoice: InvoiceComposite): number => {
  return computeNamedFeesImpl(invoice).find((f) => f.fee.getId() === PAYOUT)?.cents || 0
}

export const computeInvoiceAmountCentsNoCache = (invoice: InvoiceComposite): number => {
  const bookingIncome = invoice.bookings
    .map((b) => b.valuation.computeIncomeCents(b, b.context))
    .reduce((a, b) => a + b, 0)
  const activityAdjustments = invoice.activities.map((a) => a.costCents).reduce((a, b) => a + b, 0)
  const owedToClient = bookingIncome - activityAdjustments
  if (invoice.valuation.formula.direction === "disbursement") {
    return owedToClient
  } else {
    return owedToClient
  }
}

export const computeNamedFees = memoized(computeNamedFeesImpl, namedFeesByInvoice)
export const computeInvoicePayoutCents = memoized(computeInvoicePayoutCentsImpl, payoutByInvoice)
export const computeInvoiceAmountCents = memoized(
  computeInvoiceAmountCentsNoCache,
  netAmountByInvoice
)

if (typeof window !== "undefined" && AUTH0_BYPASS) {
  const global = window as { Invoices?: unknown }
  global.Invoices = { computeInvoicePayoutCents, computeInvoiceAmountCents, computeNamedFees }
}
