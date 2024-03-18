import ActivityComposite from "../../entity/activity-composite"
import BookingComposite from "../../entity/booking-composite"
import { be } from "../nulls"
import {
  CLEANING_FEE,
  computeExpensesCents,
  computePayoutCents,
  MANAGEMENT_FEE,
  withTaxesFeeForPdfAndQuickBooks,
} from "../invoice/booking-computation"
import { centsToDollarStringUnadorned } from "../money/money"
import InvoiceComposite from "../../entity/invoice-composite"
import {
  computeInvoiceAmountCentsNoCache,
  computeInvoicePayoutCents,
} from "../invoice/invoice-computation"
import moment, { Moment } from "moment"
import download from "../download/download"
import { chunkedLoop, forEachInArray, forEachInMap } from "../async/async"
import Client from "../../entity/client"
import * as XLSX from "xlsx"
import { QUICKBOOKS } from "./quickbooks"
import { getTaxesFeeForPdfOrQuickBooks } from "../pdf_n_report/fee_extras"

// this value exists solely for typing
const EMPTY_LINE_ITEMS: ReadonlyArray<(BookingComposite | ActivityComposite) & { client: Client }> =
  []

export type ReportRow = {
  readonly bucket: string
  readonly payouts: string
  readonly managementFees: string
  readonly cleaningFees: string
  readonly salesTaxes: string
  readonly miscTaxesAndFees: string
  readonly maintenanceCents: string
  readonly totalTaxesAndFees: string
  readonly income: string
}

export type ReportHeaders = ReadonlyArray<{
  readonly column: keyof ReportRow
  readonly label: string
}>

type ReportSimple = {
  readonly headers: ReportHeaders
  readonly rows: ReadonlyArray<ReportRow>
}

type BookingDetailed = BookingComposite & { client: Client }
type ActivityDetailed = ActivityComposite & { client: Client }

type LineItemsByBucketId = ReadonlyMap<
  string,
  { bookings: readonly BookingDetailed[]; activities: readonly ActivityDetailed[] }
>

type Bucket = {
  readonly id: string
  readonly name: string
}

type Financials = {
  payoutCents: number
  salesTaxCents: number
  totalTaxAndFeeCents: number
  maintenanceCents: number
  incomeCents: number
  cleaningFeeCents: number
  managementFeeCents: number
  bookings: {
    readonly bookingId: string
    readonly payoutCents: number
    readonly salesTax: number
    readonly totalTaxAndFeeCents: number
    readonly incomeCents: number
    readonly cleaningFeeCents: number
    readonly managementFeeCents: number
  }[]
  activities: { readonly activityId: string; readonly maintenanceFeeCents: number }[]
}

type FinancialsAndBuckets = {
  readonly financialsByBucket: ReadonlyMap<string, Financials>
  readonly totalFinancials: Readonly<Financials>
  readonly bucketById: ReadonlyMap<string, Bucket>
}

export const toBucketedLineItems = (
  bookings: ReadonlyArray<BookingDetailed>,
  activities: ReadonlyArray<ActivityDetailed>,
  bucketBy: "realty" | "owner" | "none"
): { lineItemsByBucketId: LineItemsByBucketId; bucketById: Map<string, Bucket> } => {
  const bucketById = new Map<string, Bucket>()
  const lineItemsByBucketId = new Map<
    string,
    {
      bookings: BookingDetailed[]
      activities: ActivityDetailed[]
    }
  >()

  EMPTY_LINE_ITEMS.concat(bookings)
    .concat(activities)
    .forEach((aOrB) => {
      const bucket = bucketBy === "realty" ? aOrB.realty : bucketBy === "owner" ? aOrB.client : aOrB
      bucketById.set(bucket.id, bucket)
      if (!lineItemsByBucketId.has(bucket.id)) {
        lineItemsByBucketId.set(bucket.id, { bookings: [], activities: [] })
      }
      const lineItems = be(lineItemsByBucketId.get(bucket.id))
      if (aOrB.kind === "activityComposite") {
        lineItems.activities.push(aOrB)
      } else {
        lineItems.bookings.push(aOrB)
      }
    })
  return { lineItemsByBucketId, bucketById }
}

const reportFromFinancials = (
  financialsByBucket: ReadonlyMap<string, Financials>,
  totalFinancials: Readonly<Financials>,
  bucketById: ReadonlyMap<string, Bucket>,
  bucketBy: "realty" | "owner"
): ReportSimple => {
  const beforeRows = moment()
  const rows: ReadonlyArray<ReportRow> = Array.from(financialsByBucket.entries())
    .map(([bucketId, financials]) => {
      const bucket = be(bucketById.get(bucketId))
      return {
        bucket: bucket.name,
        payouts: centsToDollarStringUnadorned(financials.payoutCents),
        salesTaxes: centsToDollarStringUnadorned(financials.salesTaxCents),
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
        bucket: "Total",
        payouts: centsToDollarStringUnadorned(totalFinancials.payoutCents),
        salesTaxes: centsToDollarStringUnadorned(totalFinancials.salesTaxCents),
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
  const bucketLabel = bucketBy === "realty" ? "Property" : "Owner"
  return {
    rows,
    headers: [
      { column: "bucket", label: bucketLabel },
      { column: "payouts", label: "Payouts" },
      { column: "managementFees", label: "Management Earnings" },
      { column: "cleaningFees", label: "Cleaning" },
      { column: "miscTaxesAndFees", label: "Taxes & Platform" },
      { column: "maintenanceCents", label: "Maintenance" },
      { column: "totalTaxesAndFees", label: "Expenses (All)" },
      { column: "income", label: "Owner Income" },
    ],
  }
}

const toFinancialsAndBuckets = async (
  invoices: ReadonlyArray<InvoiceComposite>,
  bookings: ReadonlyArray<BookingDetailed>,
  activities: ReadonlyArray<ActivityDetailed>,
  isCancelledFn: () => boolean,
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void,
  bucketBy: "realty" | "owner" | "none"
): Promise<FinancialsAndBuckets | "cancelled"> => {
  const taxesFee = getTaxesFeeForPdfOrQuickBooks()
  const { lineItemsByBucketId, bucketById } = toBucketedLineItems(bookings, activities, bucketBy)
  console.log("report gen: line items extracted at", new Date().getTime())
  const financialsByBucket = new Map<string, Financials>()
  const bookingIds = new Set(bookings.map((b) => b.id))
  const invoiceActivityIds = new Set(activities.map((a) => a.invoiceActivityId))
  console.log("invoiceActivityIds:", invoiceActivityIds)

  const wordS = bucketBy == "none" ? "invoice item" : bucketBy
  const wordPl = bucketBy === "realty" ? "realties" : `${wordS}s`
  await forEachInMap(
    lineItemsByBucketId,
    chunkedLoop(`compute ${wordPl}`, ([k]) => `compute ${bucketBy} ${k}`, isCancelledFn, true),
    async ({ activities, bookings }, bucketId) => {
      if (!financialsByBucket.has(bucketId)) {
        financialsByBucket.set(bucketId, {
          payoutCents: 0,
          salesTaxCents: 0,
          totalTaxAndFeeCents: 0,
          maintenanceCents: 0,
          incomeCents: 0,
          managementFeeCents: 0,
          cleaningFeeCents: 0,
          bookings: [],
          activities: [],
        })
      }
      const finances = be(financialsByBucket.get(bucketId))
      await forEachInArray(
        bookings,
        chunkedLoop(
          `compute bookings${bucketBy === "none" ? "" : `for one ${wordS}`}`,
          (b) => `compute booking ${b.id} for ${wordS} ${bucketId}`,
          isCancelledFn
        ),
        async (booking) => {
          const { context, valuation: valuationAsGiven } = booking
          const valuation = withTaxesFeeForPdfAndQuickBooks(valuationAsGiven, taxesFee)
          const payout = computePayoutCents(booking, valuation, context)
          const income = valuation.computeIncomeCents(booking, context)
          const cleaning = valuation.computeFeeCents(CLEANING_FEE, booking, context) || 0
          const management = valuation.computeFeeCents(MANAGEMENT_FEE, booking, context) || 0
          const expenses = computeExpensesCents(booking, valuation, context) + management
          const taxes = valuation.computeFeeCents(taxesFee.getId(), booking, context) || 0
          finances.payoutCents += payout
          finances.salesTaxCents += taxes
          finances.totalTaxAndFeeCents += expenses
          finances.incomeCents += income
          finances.cleaningFeeCents += cleaning
          finances.managementFeeCents += management
          finances.bookings.push({
            bookingId: booking.id,
            payoutCents: payout,
            salesTax: taxes,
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
          `compute activities${bucketBy === "none" ? "" : `for one ${wordS}`}`,
          (a) => `compute activity ${a.invoiceActivityId} for ${bucketBy} ${bucketId}`,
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
          bucketsComputed: generation.bucketsComputed + 1,
        },
      }))
    }
  )
  if (isCancelledFn()) {
    console.log("report cancelled")
    return "cancelled"
  }
  const beforeTotal = moment()
  const totalFinancials: Readonly<Financials> = Array.from(financialsByBucket.values()).reduce(
    (a: Financials, b: Financials) => ({
      managementFeeCents: a.managementFeeCents + b.managementFeeCents,
      maintenanceCents: a.maintenanceCents + b.maintenanceCents,
      salesTaxCents: a.salesTaxCents + b.salesTaxCents,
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
      salesTaxCents: 0,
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
  updateProgress(({ verification, ...rest }) => ({
    ...rest,
    verification: { ...verification, totalOff, fractionOff },
  }))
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
  return { financialsByBucket, totalFinancials, bucketById }
}

const reportFromEntities = async (
  invoices: ReadonlyArray<InvoiceComposite>,
  bookings: ReadonlyArray<BookingDetailed>,
  activities: ReadonlyArray<ActivityDetailed>,
  isCancelledFn: () => boolean,
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void,
  bucketBy: "realty" | "owner"
): Promise<ReportSimple | "cancelled"> => {
  const began = new Date().getTime()
  console.log("report gen: begin at", began)
  const financialsAndBuckets = await toFinancialsAndBuckets(
    invoices,
    bookings,
    activities,
    isCancelledFn,
    updateProgress,
    bucketBy
  )
  if (financialsAndBuckets === "cancelled") {
    return "cancelled"
  }
  const { financialsByBucket, totalFinancials, bucketById } = financialsAndBuckets
  const report = reportFromFinancials(financialsByBucket, totalFinancials, bucketById, bucketBy)
  const end = new Date().getTime()
  console.log("report gen: finished", moment(end).diff(moment(began)), "ms later at", end)
  updateProgress(({ ...rest }) => ({
    ...rest,
    done: true,
  }))
  return report
}

export const getBookingsBetween = (
  i: InvoiceComposite,
  startDate: Moment,
  endDate: Moment
): readonly BookingDetailed[] =>
  i.bookings
    .filter((b) => moment(b.startTs).isBetween(startDate, endDate))
    .map((b) => ({ ...b, client: i.client }))

export const getActivitiesBetween = (
  i: InvoiceComposite,
  startDate: Moment,
  endDate: Moment
): readonly ActivityDetailed[] =>
  i.activities
    .filter((a) => moment(a.happenedTs).isBetween(startDate, endDate))
    .map((a) => ({ ...a, client: i.client }))

export type ReportProgress = {
  generation: {
    bucketsComputed: number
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
    bucketsComputed: 0,
  },
  done: false,
}

type ReportOptionsSimple = {
  readonly bucketing: "owner" | "realty"
  readonly mode: "csv" | "tsv"
  readonly kind: "simple"
}

type ReportOptionsQuickbooks = {
  readonly bucketing: "none"
  readonly mode: "excel"
  readonly kind: "quickbooks"
}

export type ReportOptions = ReportOptionsSimple | ReportOptionsQuickbooks

type ReportBlobExcel = { mode: "xlsx"; output: XLSX.WorkBook }

type ReportBlobSimple = { mode: "csv" | "tsv"; output: string }

const blobFromReport = (
  mode: ReportOptionsSimple["mode"],
  report: ReportSimple
): ReportBlobSimple => {
  // eslint-disable-next-line quotes
  const columnSeparator = mode === "tsv" ? "\t" : '","'
  // eslint-disable-next-line quotes
  const columnPrefix = mode === "csv" ? '"' : ""
  // eslint-disable-next-line quotes
  const columnSuffix = mode === "csv" ? '"' : ""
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
  return { mode, output }
}

const createSimpleReportBlob = async (
  inputs: ReportInputs,
  options: ReportOptionsSimple
): Promise<ReportBlobSimple | "cancelled"> => {
  const { bookingsSelected, activitiesSelected, invoices, isCancelled, updateProgress } = inputs
  const report = await reportFromEntities(
    invoices,
    bookingsSelected,
    activitiesSelected,
    isCancelled,
    updateProgress,
    options.bucketing
  )
  if (report === "cancelled") {
    return "cancelled"
  }
  return blobFromReport(options.mode, report)
}

const createQuickbooksReportBlob = async (
  inputs: ReportInputs
): Promise<ReportBlobExcel | "cancelled"> => {
  const { bookingsSelected, activitiesSelected, invoices, isCancelled, updateProgress } = inputs
  const financials = await toFinancialsAndBuckets(
    invoices,
    bookingsSelected,
    activitiesSelected,
    isCancelled,
    updateProgress,
    "owner"
  )
  if (financials === "cancelled") {
    return "cancelled"
  }
  const workBook = XLSX.utils.book_new()
  const billsSheet = XLSX.utils.aoa_to_sheet([QUICKBOOKS.bills.columnNames])
  const invoiceSheet = XLSX.utils.aoa_to_sheet([QUICKBOOKS.invoices.columnNames])
  // TODO: finish the implementation

  XLSX.utils.book_append_sheet(workBook, billsSheet, QUICKBOOKS.bills.name)
  XLSX.utils.book_append_sheet(workBook, invoiceSheet, QUICKBOOKS.invoices.name)
  return { mode: "xlsx", output: workBook }
}

type ReportInputs = {
  bookingsSelected: readonly BookingDetailed[]
  activitiesSelected: readonly ActivityDetailed[]
  invoices: readonly InvoiceComposite[]
  isCancelled: () => boolean
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void
}

export const downloadReport = async (
  startDate: Moment,
  endDate: Moment,
  invoices: readonly InvoiceComposite[],
  options: ReportOptions,
  isCancelled: () => boolean,
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void
): Promise<void> => {
  const bookingsSelected = invoices
    .map((i) => (startDate && endDate && getBookingsBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const activitiesSelected = invoices
    .map((i) => (startDate && endDate && getActivitiesBetween(i, startDate, endDate)) || [])
    .reduce((a, b) => a.concat(b), [])
  const inputs: ReportInputs = {
    invoices,
    bookingsSelected,
    activitiesSelected,
    isCancelled,
    updateProgress,
  }
  const blob = await (options.kind === "simple"
    ? createSimpleReportBlob(inputs, options)
    : createQuickbooksReportBlob(inputs))
  if (blob === "cancelled") {
    return
  }
  const { mode, output } = blob
  const name = `report-${startDate.format("YYYY-MM-DD")}-through-${endDate.format(
    "YYYY-MM-DD"
  )}.${mode}`
  if (mode === "xlsx") {
    XLSX.writeFile(output, name)
  } else {
    download(new Blob([output]), name)
  }
}
