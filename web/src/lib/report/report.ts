import ActivityComposite from "../../entity/activity-composite"
import BookingComposite from "../../entity/booking-composite"
import { be } from "../nulls"
import { computeNetFeeCents, computePayoutCents } from "../invoice/booking-computation"
import Realty from "../../entity/realty"
import { centsToDollarStringUnadorned } from "../money/money"

// this value exists solely for typing
const EMPTY_LINE_ITEMS: ReadonlyArray<BookingComposite | ActivityComposite> = []

export type ReportRow = {
  realty: string
  revenue: string
  expenses: string
  income: string
}

export type ReportHeaders = ReadonlyArray<{ column: keyof ReportRow; label: string }>

export type Report = {
  readonly headers: ReportHeaders
  readonly rows: ReadonlyArray<ReportRow>
}

type LineItemsByRealtyId = ReadonlyMap<
  string,
  { bookings: readonly BookingComposite[]; activities: readonly ActivityComposite[] }
>

const toPropertyLineItems = (
  bookings: ReadonlyArray<BookingComposite>,
  activities: ReadonlyArray<ActivityComposite>
): { lineItemsByRealtyId: LineItemsByRealtyId; realtyById: Map<string, Realty> } => {
  const realtyById = new Map<string, Realty>()
  const lineItemsByRealtyId = new Map<
    string,
    { bookings: BookingComposite[]; activities: ActivityComposite[] }
  >()

  EMPTY_LINE_ITEMS.concat(bookings)
    .concat(activities)
    .forEach((aOrB) => {
      realtyById.set(aOrB.realty.id, aOrB.realty)
      if (!lineItemsByRealtyId.has(aOrB.realty.id)) {
        lineItemsByRealtyId.set(aOrB.realty.id, { bookings: [], activities: [] })
      }
      const lineItems = be(lineItemsByRealtyId.get(aOrB.realty.id))
      if (aOrB.kind === "activityComposite") {
        lineItems.activities.push(aOrB)
      } else {
        lineItems.bookings.push(aOrB)
      }
    })
  return { lineItemsByRealtyId, realtyById }
}

type Financials = { revenueCents: number; expensesCents: number; incomeCents: number }

export const toReport = (
  bookings: ReadonlyArray<BookingComposite>,
  activities: ReadonlyArray<ActivityComposite>
): Report => {
  const { lineItemsByRealtyId, realtyById } = toPropertyLineItems(bookings, activities)
  const financialsByProperty = new Map<string, Financials>()
  lineItemsByRealtyId.forEach(({ activities, bookings }, realtyId) => {
    if (!financialsByProperty.has(realtyId)) {
      financialsByProperty.set(realtyId, { revenueCents: 0, expensesCents: 0, incomeCents: 0 })
    }
    const finances = be(financialsByProperty.get(realtyId))
    bookings.forEach((booking) => {
      const { context, valuation } = booking
      const revenue = computePayoutCents(booking, valuation, context)
      const expenses = computeNetFeeCents(booking, valuation, context)
      const income = booking.valuation.computeIncomeCents(booking, context)
      finances.revenueCents += revenue
      finances.expensesCents += expenses
      finances.incomeCents += income
    })
    activities.forEach((activity) => {
      finances.expensesCents += activity.costCents
      finances.incomeCents -= activity.costCents
    })
  })
  const rows: ReadonlyArray<ReportRow> = Array.from(financialsByProperty.entries())
    .map(([realtyId, financials]) => {
      const realty = be(realtyById.get(realtyId))
      return {
        realty: realty.name,
        revenue: centsToDollarStringUnadorned(financials.revenueCents),
        expenses: centsToDollarStringUnadorned(financials.expensesCents),
        income: centsToDollarStringUnadorned(financials.incomeCents),
      }
    })
    .concat([
      {
        realty: "Total",
        revenue: centsToDollarStringUnadorned(
          Array.from(financialsByProperty.values())
            .map((f) => f.revenueCents)
            .reduce((a, b) => a + b, 0)
        ),
        expenses: centsToDollarStringUnadorned(
          Array.from(financialsByProperty.values())
            .map((f) => f.expensesCents)
            .reduce((a, b) => a + b, 0)
        ),
        income: centsToDollarStringUnadorned(
          Array.from(financialsByProperty.values())
            .map((f) => f.incomeCents)
            .reduce((a, b) => a + b, 0)
        ),
      },
    ])
  return {
    rows,
    headers: [
      { column: "realty", label: "Property" },
      { column: "revenue", label: "Revenue" },
      { column: "expenses", label: "Expenses" },
      { column: "income", label: "Income" },
    ],
  }
}
