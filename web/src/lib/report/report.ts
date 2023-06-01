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
import { ifPlural } from "../text/text"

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

type ChunkedLoopOptions<V> = {
  readonly chunkMillisGiveOrTake: number
  readonly pauseMillis: number
  readonly loopEffect: { overall: string; specific: (item: V) => string }
  readonly shouldExitFn: () => boolean
  readonly shouldLog: boolean
}

export const forEachInMap = async <K, V>(
  options: ChunkedLoopOptions<[K, V]>,
  items: ReadonlyMap<K, V>,
  callback: (value: V, key: K, map: ReadonlyMap<K, V>) => Promise<void>
): Promise<void> => {
  const entries = Array.from(items.entries())
  await forEachInArray(options, entries, ([k, v]) => callback(v, k, items).then())
}

const lastLogggedByKey = new Map<string, Moment | undefined>()

class LogOnceEvery {
  readonly atMostOnceEveryMs: number
  readonly key: string

  constructor(key: string, atMostOnceEveryMs: number) {
    this.key = key
    this.atMostOnceEveryMs = atMostOnceEveryMs
  }

  log(msg: readonly unknown[]): void {
    const lastLogged = lastLogggedByKey.get(this.key)
    if (lastLogged === undefined) {
      lastLogggedByKey.set(this.key, moment())
      console.log(...msg)
      return
    }
    if (moment().diff(lastLogged) < this.atMostOnceEveryMs) {
      return
    }
    lastLogggedByKey.set(this.key, moment())
    console.log(...msg)
  }
}

const loggingOn = (key: string) => ({
  atMostOnceEvery: (ms: number) => ({
    log: (...msg: readonly unknown[]) => new LogOnceEvery(key, ms).log(msg),
  }),
})

export const forEachInArray = async <V>(
  {
    chunkMillisGiveOrTake,
    loopEffect: { overall: generalDesc, specific: specificDesc },
    pauseMillis,
    shouldExitFn,
    shouldLog,
  }: ChunkedLoopOptions<V>,
  items: ReadonlyArray<V>,
  callback: (value: V, entries: ReadonlyArray<V>) => Promise<void>
): Promise<void> => {
  const delayBetweenCycle = Math.max(0, pauseMillis)
  if (items.length === 0) {
    return
  }
  const loopStart = moment()
  let chunkStart = moment()
  let minDuration = Number.MAX_VALUE
  let maxDuration = Number.MIN_VALUE
  let chunks = 1
  const beginNewCycle = () => {
    const cycleDuration = moment().diff(chunkStart)
    chunkStart = moment()
    minDuration = Math.min(minDuration, cycleDuration)
    maxDuration = Math.max(maxDuration, cycleDuration)
    chunks += 1
  }
  for (let i = 0; i < items.length; i++) {
    if (moment().diff(chunkStart) >= chunkMillisGiveOrTake && delayBetweenCycle > 0) {
      beginNewCycle()
      if (shouldExitFn()) {
        console.log(`IncrementalLoop[${specificDesc(items[i])}]: cancelling`)
        break
      }
      await sleep(delayBetweenCycle)
    }
    if (shouldExitFn()) {
      console.log(`IncrementalLoop[${specificDesc(items[i])}]: cancelling`)
      break
    }
    shouldLog &&
      loggingOn(`mid-${generalDesc}`)
        .atMostOnceEvery(3000)
        .log(
          `IncrementalLoop[${generalDesc}]: ran ${chunks} chunk${ifPlural(
            chunks,
            "s",
            ""
          )} of work at ${Math.round(
            moment().diff(loopStart) / chunks
          )}ms per chunk (avg), min ${Math.round(minDuration)}ms, max ${Math.round(maxDuration)}ms`
        )
    const value = items[i]
    await callback(value, items)
  }
  if (shouldExitFn()) {
    console.log(`IncrementalLoop[${generalDesc}]: cancelled`)
    return
  }
  const totalMs = moment().diff(loopStart)
  shouldLog &&
    loggingOn(`end-${generalDesc}`)
      .atMostOnceEvery(5000)
      .log(
        `IncrementalLoop[${generalDesc}]: ran all ${chunks} chunk${ifPlural(
          chunks,
          "s",
          ""
        )} of work at ${totalMs / chunks}ms per chunk (avg), min ${Math.round(
          minDuration
        )}ms, max ${Math.round(maxDuration)}ms, total ${totalMs}ms`
      )
}

export const toReport = async (
  invoices: ReadonlyArray<InvoiceComposite>,
  bookings: ReadonlyArray<BookingComposite>,
  activities: ReadonlyArray<ActivityComposite>,
  isCancelledFn: () => boolean
): Promise<Report | "cancelled"> => {
  const began = new Date().getTime()
  console.log("report gen: begin at", began)
  const { lineItemsByRealtyId, realtyById } = toPropertyLineItems(bookings, activities)
  console.log("report gen: line items extracted at", new Date().getTime())
  const financialsByProperty = new Map<string, Financials>()
  await forEachInMap(
    {
      chunkMillisGiveOrTake: 100,
      pauseMillis: 50,
      loopEffect: { overall: "compute realties", specific: ([k]) => `compute realty ${k}` },
      shouldExitFn: isCancelledFn,
      shouldLog: true,
    },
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
        {
          chunkMillisGiveOrTake: 100,
          pauseMillis: 50,
          loopEffect: {
            overall: "compute bookings for one realty",
            specific: (b) => `compute booking ${b.id} for realty ${realtyId}`,
          },
          shouldExitFn: isCancelledFn,
          shouldLog: false,
        },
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
        {
          pauseMillis: 50,
          chunkMillisGiveOrTake: 100,
          loopEffect: {
            overall: "compute activities for one realty",
            specific: (a) => `compute activity ${a.id} for realty ${realtyId}`,
          },
          shouldExitFn: isCancelledFn,
          shouldLog: false,
        },
        activities,
        async (activity) => {
          finances.totalOwnerExpenseCents += activity.costCents
          finances.incomeCents -= activity.costCents
        }
      )
    }
  )
  if (isCancelledFn()) {
    console.log("report cancelled")
    return "cancelled"
  }
  const beforeTotal = moment()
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
  console.log(`calculated total financials in ${moment().diff(beforeTotal)}ms`)
  const beforeInvoiceAmount = moment()
  let totalInvoiceAmountComputedAnotherWay = 0
  await forEachInArray(
    {
      shouldLog: false,
      chunkMillisGiveOrTake: 100,
      loopEffect: {
        overall: "compute total invoice amounts",
        specific: (invoice) => `compute amount for invoice ${invoice.id}`,
      },
      pauseMillis: 50,
      shouldExitFn: isCancelledFn,
    },
    invoices,
    async (invoice) => {
      totalInvoiceAmountComputedAnotherWay += computeInvoiceAmountCentsNoCache(invoice)
    }
  )
  console.log(
    `calculated independent total invoice amount in ${moment().diff(beforeInvoiceAmount)}ms`
  )
  const beforePayoutAmount = moment()
  let totalPayoutComputerAnotherWay = 0
  await forEachInArray(
    {
      shouldLog: false,
      chunkMillisGiveOrTake: 100,
      loopEffect: {
        overall: "compute total payout amounts",
        specific: (invoice) => `compute payout for invoice ${invoice.id}`,
      },
      pauseMillis: 50,
      shouldExitFn: isCancelledFn,
    },
    invoices,
    async (invoice) => {
      totalPayoutComputerAnotherWay += computeInvoicePayoutCents(invoice)
    }
  )

  console.log(
    `calculated independent total payout amount in ${moment().diff(beforePayoutAmount)}ms`
  )
  console.log({
    totalFinancials,
    totalIncomeCents: totalFinancials.incomeCents,
    totalInvoiceAmountComputedAnotherWay,
    totalPayoutComputerAnotherWay,
  })
  const beforeRows = moment()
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
  console.log(`constructed rows in ${moment().diff(beforeRows)}ms`)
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
  mode: "csv" | "tsv",
  isCancelled: () => boolean
) => {
  const bookingsSelected: BookingComposite[] = invoices
    .map((i) => (startDate && endDate && getBookingsBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const activitiesSelected: ActivityComposite[] = invoices
    .map((i) => (startDate && endDate && getActivitiesBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const report = await toReport(invoices, bookingsSelected, activitiesSelected, isCancelled)
  if (report === "cancelled") {
    return
  }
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
