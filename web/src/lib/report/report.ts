import ActivityComposite from "../../entity/activity-composite"
import BookingComposite from "../../entity/booking-composite"
import { be } from "../nulls"
import {
  CLEANING_FEE,
  computeExpensesCents,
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
import { chunkedLoop, forEachInArray, forEachInMap } from "../async/async"

// this value exists solely for typing
const EMPTY_LINE_ITEMS: ReadonlyArray<BookingComposite | ActivityComposite> = []

export type ReportRow = {
  realty: string
  payouts: string
  managementFees: string
  cleaningFees: string
  miscTaxesAndFees: string
  maintenanceCents: string
  totalTaxesAndFees: string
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

export const toRealtyLineItems = (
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
  totalTaxAndFeeCents: number
  maintenanceCents: number
  incomeCents: number
  cleaningFeeCents: number
  managementFeeCents: number
  bookings: {
    readonly bookingId: string
    readonly payoutCents: number
    readonly totalTaxAndFeeCents: number
    readonly incomeCents: number
    readonly cleaningFeeCents: number
    readonly managementFeeCents: number
  }[]
  activities: { readonly activityId: string; readonly maintenanceFeeCents: number }[]
}

export const toReport = async (
  invoices: ReadonlyArray<InvoiceComposite>,
  bookings: ReadonlyArray<BookingComposite>,
  activities: ReadonlyArray<ActivityComposite>,
  isCancelledFn: () => boolean,
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void
): Promise<Report | "cancelled"> => {
  const began = new Date().getTime()
  console.log("report gen: begin at", began)
  const { lineItemsByRealtyId, realtyById } = toRealtyLineItems(bookings, activities)
  console.log("report gen: line items extracted at", new Date().getTime())
  const financialsByProperty = new Map<string, Financials>()
  const bookingIds = new Set(bookings.map((b) => b.id))
  const invoiceActivityIds = new Set(activities.map((a) => a.invoiceActivityId))
  console.log("invoiceActivityIds:", invoiceActivityIds)

  await forEachInMap(
    lineItemsByRealtyId,
    chunkedLoop("compute realties", ([k]) => `compute realty ${k}`, isCancelledFn, true),
    async ({ activities, bookings }, realtyId) => {
      if (!financialsByProperty.has(realtyId)) {
        financialsByProperty.set(realtyId, {
          payoutCents: 0,
          maintenanceCents: 0,
          totalTaxAndFeeCents: 0,
          incomeCents: 0,
          managementFeeCents: 0,
          cleaningFeeCents: 0,
          bookings: [],
          activities: [],
        })
      }
      const finances = be(financialsByProperty.get(realtyId))
      await forEachInArray(
        bookings,
        chunkedLoop(
          "compute bookings for one realty",
          (b) => `compute booking ${b.id} for realty ${realtyId}`,
          isCancelledFn
        ),
        async (booking) => {
          const { context, valuation } = booking
          const payout = computePayoutCents(booking, valuation, context)
          const income = booking.valuation.computeIncomeCents(booking, context)
          const cleaning = booking.valuation.computeFeeCents(CLEANING_FEE, booking, context) || 0
          const management =
            booking.valuation.computeFeeCents(MANAGEMENT_FEE, booking, context) || 0
          const expenses = computeExpensesCents(booking, valuation, context) + management
          finances.payoutCents += payout
          finances.totalTaxAndFeeCents += expenses
          finances.incomeCents += income
          finances.cleaningFeeCents += cleaning
          finances.managementFeeCents += management
          finances.bookings.push({
            bookingId: booking.id,
            payoutCents: payout,
            totalTaxAndFeeCents: expenses,
            incomeCents: income,
            cleaningFeeCents: cleaning,
            managementFeeCents: management,
          })
        }
      )
      await forEachInArray(
        activities,
        chunkedLoop(
          "compute activities for one realty",
          (a) => `compute activity ${a.invoiceActivityId} for realty ${realtyId}`,
          isCancelledFn
        ),
        async (activity) => {
          finances.maintenanceCents += activity.costCents
          finances.incomeCents -= activity.costCents
          finances.activities.push({
            activityId: activity.invoiceActivityId,
            maintenanceFeeCents: activity.costCents,
          })
        }
      )
      updateProgress(({ generation, ...rest }) => ({
        ...rest,
        generation: {
          ...generation,
          realtiesComputed: generation.realtiesComputed + 1,
        },
      }))
    }
  )
  if (isCancelledFn()) {
    console.log("report cancelled")
    return "cancelled"
  }
  const beforeTotal = moment()
  const totalFinancials = Array.from(financialsByProperty.values()).reduce(
    (a: Financials, b: Financials) => ({
      managementFeeCents: a.managementFeeCents + b.managementFeeCents,
      maintenanceCents: a.maintenanceCents + b.maintenanceCents,
      totalTaxAndFeeCents: a.totalTaxAndFeeCents + b.totalTaxAndFeeCents,
      incomeCents: a.incomeCents + b.incomeCents,
      cleaningFeeCents: a.cleaningFeeCents + b.cleaningFeeCents,
      payoutCents: a.payoutCents + b.payoutCents,
      bookings: a.bookings.concat(b.bookings),
      activities: a.activities.concat(b.activities),
    }),
    {
      managementFeeCents: 0,
      totalTaxAndFeeCents: 0,
      maintenanceCents: 0,
      incomeCents: 0,
      cleaningFeeCents: 0,
      payoutCents: 0,
      bookings: [],
      activities: [],
    }
  )
  console.log(`calculated total financials in ${moment().diff(beforeTotal)}ms`)
  const beforeInvoiceAmount = moment()
  let totalInvoiceAmountComputedAnotherWay = 0
  let totalBookingIncomeIgnored = 0
  let totalActivityFeesIgnored = 0
  await forEachInArray(
    invoices,
    chunkedLoop(
      "recompute total of net invoice amounts for verification",
      (invoice) => `recompute net amount for invoice ${invoice.id}`,
      isCancelledFn,
      true,
      90
    ),
    async (invoice) => {
      totalInvoiceAmountComputedAnotherWay += computeInvoiceAmountCentsNoCache(invoice)
      invoice.bookings
        .filter((b) => !bookingIds.has(b.id))
        .forEach((b) => {
          totalInvoiceAmountComputedAnotherWay -= b.valuation.computeIncomeCents(b, b.context)
          totalBookingIncomeIgnored += b.valuation.computeIncomeCents(b, b.context)
        })
      invoice.activities
        .filter((a) => !invoiceActivityIds.has(a.invoiceActivityId))
        .forEach((a) => {
          totalInvoiceAmountComputedAnotherWay += a.costCents
          totalActivityFeesIgnored += a.costCents
        })
      updateProgress(({ verification, ...rest }) => ({
        ...rest,
        verification: {
          ...verification,
          invoiceNetsDone: verification.invoiceNetsDone + 1,
        },
      }))
    }
  )
  let totalPayoutComputerAnotherWay = 0
  await forEachInArray(
    invoices,
    chunkedLoop(
      "recompute total of payouts for verification",
      (invoice) => `recompute payout for invoice ${invoice.id}`,
      isCancelledFn,
      true,
      90
    ),
    async (invoice) => {
      totalPayoutComputerAnotherWay += computeInvoicePayoutCents(invoice)
      invoice.bookings.forEach((b) => {
        if (bookingIds.has(b.id)) {
          return
        }
        totalPayoutComputerAnotherWay -= computePayoutCents(b, b.valuation, b.context)
      })
      updateProgress(({ verification, ...rest }) => ({
        ...rest,
        verification: {
          ...verification,
          payoutsDone: verification.payoutsDone + 1,
        },
      }))
    }
  )
  if (isCancelledFn()) {
    console.log("report cancelled")
    return "cancelled"
  }
  console.log(
    `calculated independent total invoice amounts in ${moment().diff(beforeInvoiceAmount)}ms`
  )
  const totalOff = totalInvoiceAmountComputedAnotherWay - totalFinancials.incomeCents
  const fractionOff = totalOff / (totalFinancials.incomeCents || 1)
  const beforeRows = moment()
  const rows: ReadonlyArray<ReportRow> = Array.from(financialsByProperty.entries())
    .map(([realtyId, financials]) => {
      const realty = be(realtyById.get(realtyId))
      return {
        realty: realty.name,
        payouts: centsToDollarStringUnadorned(financials.payoutCents),
        miscTaxesAndFees: centsToDollarStringUnadorned(
          financials.totalTaxAndFeeCents -
            financials.managementFeeCents -
            financials.cleaningFeeCents
        ),
        maintenanceCents: centsToDollarStringUnadorned(financials.maintenanceCents),
        totalTaxesAndFees: centsToDollarStringUnadorned(
          financials.totalTaxAndFeeCents + financials.maintenanceCents
        ),
        income: centsToDollarStringUnadorned(financials.incomeCents),
        managementFees: centsToDollarStringUnadorned(financials.managementFeeCents),
        cleaningFees: centsToDollarStringUnadorned(financials.cleaningFeeCents),
      } as ReportRow
    })
    .concat([
      {
        realty: "Total",
        payouts: centsToDollarStringUnadorned(totalFinancials.payoutCents),
        miscTaxesAndFees: centsToDollarStringUnadorned(
          totalFinancials.totalTaxAndFeeCents -
            totalFinancials.managementFeeCents -
            totalFinancials.cleaningFeeCents
        ),
        totalTaxesAndFees: centsToDollarStringUnadorned(
          totalFinancials.totalTaxAndFeeCents + totalFinancials.maintenanceCents
        ),
        income: centsToDollarStringUnadorned(totalFinancials.incomeCents),
        managementFees: centsToDollarStringUnadorned(totalFinancials.managementFeeCents),
        cleaningFees: centsToDollarStringUnadorned(totalFinancials.cleaningFeeCents),
        maintenanceCents: centsToDollarStringUnadorned(totalFinancials.maintenanceCents),
      } as ReportRow,
    ])
  console.log(`constructed rows in ${moment().diff(beforeRows)}ms`)
  const report: Report = {
    rows,
    headers: [
      { column: "realty", label: "Property" },
      { column: "payouts", label: "Payouts" },
      { column: "managementFees", label: "Management Earnings" },
      { column: "cleaningFees", label: "Cleaning" },
      { column: "miscTaxesAndFees", label: "Taxes & Platform" },
      { column: "maintenanceCents", label: "Maintenance" },
      { column: "totalTaxesAndFees", label: "Expenses (All)" },
      { column: "income", label: "Owner Income" },
    ],
  }
  const end = new Date().getTime()
  console.log("report gen: finished", moment(end).diff(moment(began)), "ms later at", end)
  console.log({
    totalFinancials,
    totalIncomeCents: totalFinancials.incomeCents,
    totalInvoiceAmountComputedAnotherWay,
    totalPayoutComputerAnotherWay,
    totalBookingIncomeIgnored,
    totalActivityFeesIgnored,
    totalAmountIgnored: totalBookingIncomeIgnored + totalActivityFeesIgnored,
    totalOff,
    fractionOff,
  })
  updateProgress(({ verification, ...rest }) => ({
    ...rest,
    done: true,
    verification: { ...verification, totalOff, fractionOff },
  }))
  return report
}

export const getBookingsBetween = (i: InvoiceComposite, startDate: Moment, endDate: Moment) =>
  i.bookings.filter((b) => moment(b.startTs).isBetween(startDate, endDate))

export const getActivitiesBetween = (i: InvoiceComposite, startDate: Moment, endDate: Moment) =>
  i.activities.filter((a) => moment(a.happenedTs).isBetween(startDate, endDate))

export type ReportProgress = {
  generation: {
    realtiesComputed: number
  }
  verification: {
    invoiceNetsDone: number
    payoutsDone: number
    totalOff: number
    fractionOff: number
  }
  done: boolean
}

export const NO_REPORT_PROGRESS: ReportProgress = {
  verification: {
    payoutsDone: 0,
    invoiceNetsDone: 0,
    totalOff: 0,
    fractionOff: 0,
  },
  generation: {
    realtiesComputed: 0,
  },
  done: false,
}

export const downloadCsvOrTsv = async (
  startDate: Moment,
  endDate: Moment,
  invoices: readonly InvoiceComposite[],
  mode: "csv" | "tsv",
  isCancelled: () => boolean,
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void
): Promise<void> => {
  const bookingsSelected: BookingComposite[] = invoices
    .map((i) => (startDate && endDate && getBookingsBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const activitiesSelected: ActivityComposite[] = invoices
    .map((i) => (startDate && endDate && getActivitiesBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const report = await toReport(
    invoices,
    bookingsSelected,
    activitiesSelected,
    isCancelled,
    updateProgress
  )
  if (report === "cancelled") {
    return
  }
  const columnSeparator = mode === "tsv" ? "\t" : "\",\""
  const columnPrefix = mode === "csv" ? "\"" : ""
  const columnSuffix = mode === "csv" ? "\"" : ""
  const header =
    columnPrefix +
    report.headers
      .map((h) => h.label.replaceAll(columnSeparator, "").replaceAll("\n", ""))
      .join(columnSeparator) +
    columnSuffix
  const rows = report.rows.map(
    (r) =>
      columnPrefix +
      report.headers
        .map((h) => r[h.column].replaceAll(columnSeparator, "").replaceAll("\n", ""))
        .join(columnSeparator) +
      columnSuffix
  )
  const output = [header, rows.join("\n")].join("\n") + "\n"
  console.log("downloading:", output)
  download(
    new Blob([output]),
    `report-${startDate.format("YYYY-MM-DD")}-through-${endDate.format("YYYY-MM-DD")}.${mode}`
  )
}
