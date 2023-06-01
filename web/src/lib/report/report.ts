import ActivityComposite from "../../entity/activity-composite"
import BookingComposite from "../../entity/booking-composite"
import { be } from "../nulls"
import {
  CLEANING_FEE,
  computeNetFeeCents,
  computePayoutCents,
  MANAGEMENT_FEE,
} from "../invoice/booking-computation"
import Realty from "../../entity/realty"
import { centsToDollarStringUnadorned } from "../money/money"
import InvoiceComposite from "../../entity/invoice-composite"
import {
  computeInvoiceAmountCentsNoCache,
  computeInvoicePayoutCents,
} from "../invoice/invoice-computation"
import moment, { Moment } from "moment"
import download from "../download/download"

// this value exists solely for typing
const EMPTY_LINE_ITEMS: ReadonlyArray<BookingComposite | ActivityComposite> = []

export type ReportRow = {
  realty: string
  payouts: string
  managementFees: string
  cleaningFees: string
  miscOwnerExpenses: string
  totalOwnerExpenses: string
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

type Financials = {
  payoutCents: number
  totalOwnerExpenseCents: number
  incomeCents: number
  cleaningFeeCents: number
  managementFeeCents: number
}

async function sleep(ms: number) {
  await new Promise<void>((resolve) => setTimeout(resolve, ms))
}

export const forEachInMap = async <K, V>(
  options: {
    stepsPerCycle: number
    delayBetweenCycle: number
  },
  items: ReadonlyMap<K, V>,
  callback: (value: V, key: K, map: ReadonlyMap<K, V>) => Promise<void>
): Promise<void> => {
  const entries = Array.from(items.entries())
  await forEachInArray(options, entries, ([k, v]) => callback(v, k, items).then())
}

export const forEachInArray = async <V>(
  options: {
    stepsPerCycle: number
    delayBetweenCycle: number
  },
  items: ReadonlyArray<V>,
  callback: (value: V, entries: ReadonlyArray<V>) => Promise<void>
): Promise<void> => {
  const stepsPerCycle = Math.max(options.stepsPerCycle, 1)
  const delayBetweenCycle = Math.max(0, options.delayBetweenCycle)
  for (let i = 0; i < items.length; i++) {
    if (i >= stepsPerCycle && delayBetweenCycle > 0) {
      await sleep(delayBetweenCycle)
    }
    const value = items[i]
    await callback(value, items)
  }
}

export const toReport = async (
  invoices: ReadonlyArray<InvoiceComposite>,
  bookings: ReadonlyArray<BookingComposite>,
  activities: ReadonlyArray<ActivityComposite>
): Promise<Report> => {
  const began = new Date().getTime()
  console.log("report gen: begin at", began)
  const { lineItemsByRealtyId, realtyById } = toPropertyLineItems(bookings, activities)
  console.log("report gen: line items extracted at", new Date().getTime())
  const financialsByProperty = new Map<string, Financials>()
  await forEachInMap(
    { stepsPerCycle: 1, delayBetweenCycle: 50 },
    lineItemsByRealtyId,
    async ({ activities, bookings }, realtyId) => {
      if (!financialsByProperty.has(realtyId)) {
        financialsByProperty.set(realtyId, {
          payoutCents: 0,
          totalOwnerExpenseCents: 0,
          incomeCents: 0,
          managementFeeCents: 0,
          cleaningFeeCents: 0,
        })
      }
      const finances = be(financialsByProperty.get(realtyId))
      await forEachInArray(
        { delayBetweenCycle: 50, stepsPerCycle: 5 },
        bookings,
        async (booking) => {
          const { context, valuation } = booking
          const payout = computePayoutCents(booking, valuation, context)
          const expenses = computeNetFeeCents(booking, valuation, context)
          const income = booking.valuation.computeIncomeCents(booking, context)
          const cleaning = booking.valuation.computeFeeCents(CLEANING_FEE, booking, context) || 0
          const management =
            booking.valuation.computeFeeCents(MANAGEMENT_FEE, booking, context) || 0
          finances.payoutCents += payout
          finances.totalOwnerExpenseCents += expenses
          finances.incomeCents += income
          finances.cleaningFeeCents += cleaning
          finances.managementFeeCents += management
        }
      )
      await forEachInArray(
        { delayBetweenCycle: 50, stepsPerCycle: 5 },
        activities,
        async (activity) => {
          finances.totalOwnerExpenseCents += activity.costCents
          finances.incomeCents -= activity.costCents
        }
      )
    }
  )
  const totalFinancials = Array.from(financialsByProperty.values()).reduce(
    (a, b) => ({
      managementFeeCents: a.managementFeeCents + b.managementFeeCents,
      totalOwnerExpenseCents: a.totalOwnerExpenseCents + b.totalOwnerExpenseCents,
      incomeCents: a.incomeCents + b.incomeCents,
      cleaningFeeCents: a.cleaningFeeCents + b.cleaningFeeCents,
      payoutCents: a.payoutCents + b.payoutCents,
    }),
    {
      managementFeeCents: 0,
      totalOwnerExpenseCents: 0,
      incomeCents: 0,
      cleaningFeeCents: 0,
      payoutCents: 0,
    }
  )
  const totalInvoiceAmountComputedAnotherWay = invoices
    .map((invoice) => computeInvoiceAmountCentsNoCache(invoice))
    .reduce((a, b) => a + b, 0)

  const totalPayoutComputerAnotherWay = invoices
    .map((invoice) => computeInvoicePayoutCents(invoice))
    .reduce((a, b) => a + b, 0)

  console.log({
    totalFinancials,
    totalIncomeCents: totalFinancials.incomeCents,
    totalInvoiceAmountComputedAnotherWay,
    totalPayoutComputerAnotherWay,
  })

  const rows: ReadonlyArray<ReportRow> = Array.from(financialsByProperty.entries())
    .map(([realtyId, financials]) => {
      const realty = be(realtyById.get(realtyId))
      return {
        realty: realty.name,
        payouts: centsToDollarStringUnadorned(financials.payoutCents),
        miscOwnerExpenses: centsToDollarStringUnadorned(
          financials.totalOwnerExpenseCents -
            financials.managementFeeCents -
            financials.cleaningFeeCents
        ),
        totalOwnerExpenses: centsToDollarStringUnadorned(financials.totalOwnerExpenseCents),
        income: centsToDollarStringUnadorned(financials.incomeCents),
        managementFees: centsToDollarStringUnadorned(financials.managementFeeCents),
        cleaningFees: centsToDollarStringUnadorned(financials.cleaningFeeCents),
      } as ReportRow
    })
    .concat([
      {
        realty: "Total",
        payouts: centsToDollarStringUnadorned(totalFinancials.payoutCents),
        miscOwnerExpenses: centsToDollarStringUnadorned(
          totalFinancials.totalOwnerExpenseCents -
            totalFinancials.managementFeeCents -
            totalFinancials.cleaningFeeCents
        ),
        totalOwnerExpenses: centsToDollarStringUnadorned(totalFinancials.totalOwnerExpenseCents),
        income: centsToDollarStringUnadorned(totalFinancials.incomeCents),
        managementFees: centsToDollarStringUnadorned(totalFinancials.managementFeeCents),
        cleaningFees: centsToDollarStringUnadorned(totalFinancials.cleaningFeeCents),
      } as ReportRow,
    ])
  const report: Report = {
    rows,
    headers: [
      { column: "realty", label: "Property" },
      { column: "payouts", label: "Payouts" },
      { column: "cleaningFees", label: "Cleaning Fees" },
      { column: "managementFees", label: "Management Fees" },
      { column: "miscOwnerExpenses", label: "Owner Expenses (misc)" },
      { column: "totalOwnerExpenses", label: "Owner Expenses (total)" },
      { column: "income", label: "Net Owner Income" },
    ],
  }
  const end = new Date().getTime()
  console.log("report gen: finished", moment(end).diff(moment(began)), "ms later at", end)
  return report
}

export const getBookingsBetween = (i: InvoiceComposite, startDate: Moment, endDate: Moment) =>
  i.bookings.filter((b) => {
    if (moment(b.startTs).isBetween(startDate, endDate)) {
      return true
    }
    return (
      moment(b.startTs).toDate().toLocaleDateString() === startDate.toDate().toLocaleDateString()
    )
  })

export const getActivitiesBetween = (i: InvoiceComposite, startDate: Moment, endDate: Moment) =>
  i.activities.filter((a) => moment(a.happenedTs).isBetween(startDate, endDate))

export const downloadCsvOrTsv = async (
  startDate: Moment,
  endDate: Moment,
  invoices: readonly InvoiceComposite[],
  mode: "csv" | "tsv"
) => {
  const bookingsSelected: BookingComposite[] = invoices
    .map((i) => (startDate && endDate && getBookingsBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const activitiesSelected: ActivityComposite[] = invoices
    .map((i) => (startDate && endDate && getActivitiesBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const report = await toReport(invoices, bookingsSelected, activitiesSelected)
  const columnSeparator = mode === "tsv" ? "\t" : "\",\""
  const columnPrefix = mode === "csv" ? "\"" : ""
  const columnSuffix = mode === "csv" ? "\"" : ""
  const header =
    columnPrefix +
    report.headers.map((h) => h.label.replaceAll(columnSeparator, "")).join(columnSeparator) +
    columnSuffix
  const rows = report.rows.map(
    (r) =>
      columnPrefix +
      report.headers.map((h) => r[h.column].replaceAll(columnSeparator, "")).join(columnSeparator) +
      columnSuffix
  )
  const output = [header, rows.join("\n")].join("\n") + "\n"
  console.log("downloading:", output)
  download(
    new Blob([output]),
    `report-${startDate.format("YYYY-MM-DD")}-through-${endDate.format("YYYY-MM-DD")}.${mode}`
  )
}
