import ActivityComposite from "../../entity/activity-composite"
import BookingComposite from "../../entity/booking-composite"
import { be } from "../nulls"
import {
  CLEANING_FEE,
  computeExpensesCents,
  computePayoutCents,
  MANAGEMENT_FEE,
  PLATFORM_FEE_OWED,
  PROCESSING_FEE_OWED,
  withTaxesFeeForPdfAndQuickBooks,
} from "../invoice/booking-computation"
import { centsToMoneyStringUnadorned } from "../money/money"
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
import { QUICKBOOKS, toBillRows, toInvoiceRows } from "./quickbooks"
import { getTaxesFeeForPdfOrQuickBooks } from "../pdf_n_report/fee_extras"
import { Bucket, Financials, FinancialsAndBuckets } from "./financials"
import Realty from "../../entity/realty"
import { ifPlural, pl, toSentenceCase } from "../text/text"
import { Currency } from "../money/currency"
import { ReportInvoiceTally } from "../data/transform/report-transform"

// this value exists solely for typing
const EMPTY_LINE_ITEMS: ReadonlyArray<BookingDetailed | ActivityDetailed> = []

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

type BookingDetailed = BookingComposite & { client: Client; invoice: InvoiceComposite }
type ActivityDetailed = ActivityComposite & { client: Client; invoice: InvoiceComposite }

type LineItemsByBucketId = ReadonlyMap<
  string,
  { bookings: readonly BookingDetailed[]; activities: readonly ActivityDetailed[] }
>

export const toBucketedLineItems = (
  bookings: ReadonlyArray<BookingDetailed>,
  activities: ReadonlyArray<ActivityDetailed>,
  bucketBy: "realty" | "owner" | "invoice" | "item"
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
      const bucket =
        bucketBy === "realty"
          ? { ...aOrB.realty, nameOrNumber: aOrB.realty.name }
          : bucketBy === "owner"
            ? { ...aOrB.client, nameOrNumber: aOrB.client.name }
            : bucketBy === "invoice"
              ? { ...aOrB.invoice, nameOrNumber: aOrB.invoice.invoiceNumber }
              : {
                ...aOrB,
                id: aOrB.kind === "activityComposite" ? aOrB.invoiceActivityId : aOrB.id,
                nameOrNumber: aOrB.name,
              }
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
  bucketBy: "realty" | "owner" | "invoice" | "item",
  currency: Currency
): ReportSimple => {
  const beforeRows = moment()
  const rows: ReadonlyArray<ReportRow> = Array.from(financialsByBucket.entries())
    .map(([bucketId, financials]) => {
      const bucket = be(bucketById.get(bucketId))
      return {
        bucket: bucket.nameOrNumber,
        payouts: centsToMoneyStringUnadorned(currency, financials.payoutCents),
        salesTaxes: centsToMoneyStringUnadorned(currency, financials.salesTaxCents),
        miscTaxesAndFees: centsToMoneyStringUnadorned(
          currency,
          financials.totalTaxAndFeeCents -
            financials.managementFeeCents -
            financials.cleaningFeeCents
        ),
        maintenanceCents: centsToMoneyStringUnadorned(currency, financials.activityCents),
        totalTaxesAndFees: centsToMoneyStringUnadorned(
          currency,
          financials.totalTaxAndFeeCents + financials.activityCents
        ),
        income: centsToMoneyStringUnadorned(currency, financials.incomeCents),
        managementFees: centsToMoneyStringUnadorned(currency, financials.managementFeeCents),
        cleaningFees: centsToMoneyStringUnadorned(currency, financials.cleaningFeeCents),
      } as ReportRow
    })
    .concat([
      {
        bucket: "Total",
        payouts: centsToMoneyStringUnadorned(currency, totalFinancials.payoutCents),
        salesTaxes: centsToMoneyStringUnadorned(currency, totalFinancials.salesTaxCents),
        miscTaxesAndFees: centsToMoneyStringUnadorned(
          currency,
          totalFinancials.totalTaxAndFeeCents -
            totalFinancials.managementFeeCents -
            totalFinancials.cleaningFeeCents
        ),
        totalTaxesAndFees: centsToMoneyStringUnadorned(
          currency,
          totalFinancials.totalTaxAndFeeCents + totalFinancials.activityCents
        ),
        income: centsToMoneyStringUnadorned(currency, totalFinancials.incomeCents),
        managementFees: centsToMoneyStringUnadorned(currency, totalFinancials.managementFeeCents),
        cleaningFees: centsToMoneyStringUnadorned(currency, totalFinancials.cleaningFeeCents),
        maintenanceCents: centsToMoneyStringUnadorned(currency, totalFinancials.activityCents),
      } as ReportRow,
    ])
  console.log(`constructed rows in ${moment().diff(beforeRows)}ms`)
  const bucketLabel =
    bucketBy === "realty"
      ? "Property"
      : bucketBy === "owner"
        ? "Owner"
        : bucketBy === "invoice"
          ? "Invoice"
          : "Booking or Billable"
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
  bucketBy: "realty" | "owner" | "invoice" | "item"
): Promise<FinancialsAndBuckets | "cancelled"> => {
  // TODO: implement "item" on top of pre-currency tagged commit and compare report results between the two revisions
  const taxesFee = getTaxesFeeForPdfOrQuickBooks()
  const { lineItemsByBucketId, bucketById } = toBucketedLineItems(bookings, activities, bucketBy)
  console.log("report gen: line items extracted at", new Date().getTime())
  const financialsByBucket = new Map<string, Financials>()
  const bookingIds = new Set(bookings.map((b) => b.id))
  const invoiceActivityIds = new Set(activities.map((a) => a.invoiceActivityId))
  console.log("invoiceActivityIds:", invoiceActivityIds)

  const wordS = bucketBy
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
          activityCents: 0,
          incomeCents: 0,
          managementFeeCents: 0,
          platformFeeCents: 0,
          paymentProcessingFeeCents: 0,
          cleaningFeeCents: 0,
          bookings: [],
          activities: [],
        })
      }
      const finances = be(financialsByBucket.get(bucketId))
      await forEachInArray(
        bookings,
        chunkedLoop(
          `compute bookings for ${wordS}`,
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
          const platform = valuation.computeFeeCents(PLATFORM_FEE_OWED, booking, context) || 0
          const processing = valuation.computeFeeCents(PROCESSING_FEE_OWED, booking, context) || 0
          finances.payoutCents += payout
          finances.salesTaxCents += taxes
          finances.totalTaxAndFeeCents += expenses
          finances.incomeCents += income
          finances.cleaningFeeCents += cleaning
          finances.managementFeeCents += management
          finances.platformFeeCents += platform
          finances.paymentProcessingFeeCents += processing
          finances.bookings.push({
            platform: toSentenceCase(
              booking.context.platform === "vrbo" ? "VRBO" : booking.context.platform
            ),
            checkIn: moment(booking.startTs),
            checkOut: moment(booking.endTs),
            bookingId: booking.id,
            payoutCents: payout,
            salesTaxCents: taxes,
            platformFeeCents: platform,
            paymentProcessingFeeCents: processing,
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
          `compute activities for ${wordS}`,
          (a) => `compute activity ${a.invoiceActivityId} for ${bucketBy} ${bucketId}`,
          isCancelledFn
        ),
        async (activity) => {
          finances.activityCents += activity.costCents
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
      activityCents: a.activityCents + b.activityCents,
      salesTaxCents: a.salesTaxCents + b.salesTaxCents,
      totalTaxAndFeeCents: a.totalTaxAndFeeCents + b.totalTaxAndFeeCents,
      incomeCents: a.incomeCents + b.incomeCents,
      cleaningFeeCents: a.cleaningFeeCents + b.cleaningFeeCents,
      payoutCents: a.payoutCents + b.payoutCents,
      platformFeeCents: a.platformFeeCents + b.platformFeeCents,
      paymentProcessingFeeCents: a.paymentProcessingFeeCents + b.paymentProcessingFeeCents,
      bookings: a.bookings.concat(b.bookings),
      activities: a.activities.concat(b.activities),
    }),
    {
      managementFeeCents: 0,
      totalTaxAndFeeCents: 0,
      salesTaxCents: 0,
      activityCents: 0,
      incomeCents: 0,
      cleaningFeeCents: 0,
      platformFeeCents: 0,
      paymentProcessingFeeCents: 0,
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
  switch (bucketBy) {
  case "realty":
    return {
      financialsByBucket,
      totalFinancials,
      bucketById: bucketById as unknown as ReadonlyMap<string, Realty & Bucket>,
      bucketType: "realty",
    }
  case "owner":
    return {
      financialsByBucket,
      totalFinancials,
      bucketById: bucketById as unknown as ReadonlyMap<string, Client & Bucket>,
      bucketType: "owner",
    }
  case "invoice":
    return {
      financialsByBucket,
      totalFinancials,
      bucketById: bucketById as unknown as ReadonlyMap<string, InvoiceComposite & Bucket>,
      bucketType: "invoice",
    }
  case "item":
    return {
      financialsByBucket,
      totalFinancials,
      bucketById: bucketById as unknown as ReadonlyMap<
          string,
          BookingDetailed & ActivityDetailed
        >,
      bucketType: "item",
    }
  default:
    // TODO: test that error thrown here is handled well
    throw new Error("unrecognize bucket type")
  }
}

const reportFromEntities = async (
  invoices: ReadonlyArray<InvoiceComposite>,
  bookings: ReadonlyArray<BookingDetailed>,
  activities: ReadonlyArray<ActivityDetailed>,
  isCancelledFn: () => boolean,
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void,
  bucketBy: "realty" | "owner" | "invoice" | "item",
  currency: Currency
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
  const report = reportFromFinancials(
    financialsByBucket,
    totalFinancials,
    bucketById,
    bucketBy,
    currency
  )
  const end = new Date().getTime()
  console.log("report gen: finished", moment(end).diff(moment(began)), "ms later at", end)
  updateProgress(({ ...rest }) => ({
    ...rest,
    done: true,
  }))
  return report
}

const isBookingBetween = (b: BookingComposite, startDate: moment.Moment, endDate: moment.Moment) =>
  moment(b.startTs).isBetween(startDate, endDate)

export const getBookings = (invoice: InvoiceComposite): readonly BookingDetailed[] =>
  invoice.bookings.map((b) => ({ ...b, client: invoice.client, invoice }))

export const getActivities = (invoice: InvoiceComposite): readonly ActivityDetailed[] =>
  invoice.activities.map((a) => ({ ...a, client: invoice.client, invoice }))

function isActivityBetween(a: ActivityComposite, startDate: moment.Moment, endDate: moment.Moment) {
  return moment(a.happenedTs).isBetween(startDate, endDate)
}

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
  readonly bucketing: "owner" | "realty" | "item"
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
  const { bookingsSelected, activitiesSelected, invoices, isCancelled, updateProgress, currency } =
    inputs
  const report = await reportFromEntities(
    invoices,
    bookingsSelected,
    activitiesSelected,
    isCancelled,
    updateProgress,
    options.bucketing,
    currency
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
    "invoice"
  )
  if (financials === "cancelled") {
    return "cancelled"
  }
  if (financials.bucketType !== "invoice") {
    throw new Error(
      `programmer error: expected bucket type to be: invoice, got: ${financials.bucketType}`
    )
  }
  const workBook = XLSX.utils.book_new()
  const billRows = toBillRows(financials)
  const invoiceRows = toInvoiceRows(financials)
  const billSheetData = [
    [...QUICKBOOKS.bills.columnNames],
    ...billRows.map(
      (bill) =>
        Array.from(QUICKBOOKS.bills.columnNames.map((c) => bill[c])) as (string | number | Date)[]
    ),
  ]
  const invoiceSheetData = [
    [...QUICKBOOKS.invoices.columnNames],
    ...invoiceRows.map(
      (invoice) =>
        Array.from(QUICKBOOKS.invoices.columnNames.map((c) => invoice[c])) as (
          | string
          | number
          | Date
        )[]
    ),
  ]
  console.log({ billSheetData, invoiceSheetData })
  const billsSheet = XLSX.utils.aoa_to_sheet(billSheetData, {})
  const invoicesSheet = XLSX.utils.aoa_to_sheet(invoiceSheetData)
  const billCols = billsSheet["!cols"] || []
  for (let i = 0; i < billCols.length; i++) {
    const inThere = !!QUICKBOOKS.bills.comments[QUICKBOOKS.bills.columnNames[i]]
    if (!inThere) {
      billCols[i] = { hidden: true }
    }
  }
  const invoiceCols = invoicesSheet["!cols"] || []
  for (let i = 0; i < invoiceCols.length; i++) {
    const inThere = !!QUICKBOOKS.invoices.comments[QUICKBOOKS.invoices.columnNames[i]]
    if (!inThere) {
      invoiceCols[i] = { hidden: true }
    }
  }
  XLSX.utils.book_append_sheet(workBook, billsSheet, QUICKBOOKS.bills.name)
  XLSX.utils.book_append_sheet(workBook, invoicesSheet, QUICKBOOKS.invoices.name)
  updateProgress(({ ...rest }) => ({
    ...rest,
    done: true,
  }))
  return { mode: "xlsx", output: workBook }
}

type ReportInputs = {
  bookingsSelected: readonly BookingDetailed[]
  activitiesSelected: readonly ActivityDetailed[]
  invoices: readonly InvoiceComposite[]
  isCancelled: () => boolean
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void
  currency: Currency
}

export const downloadReport = async (
  startDate: Moment,
  endDate: Moment,
  invoices: readonly InvoiceComposite[],
  options: ReportOptions,
  isCancelled: () => boolean,
  updateProgress: (update: (progress: ReportProgress) => ReportProgress) => void,
  currency: Currency
): Promise<void> => {
  const bookingsSelected = invoices
    .map((i) => (startDate && endDate && getBookings(i)) || [])
    .reduce((a, b) => a.concat(b), [])
  const activitiesSelected = invoices
    .map((i) => (startDate && endDate && getActivities(i)) || [])
    .reduce((a, b) => a.concat(b), [])
  const inputs: ReportInputs = {
    invoices,
    bookingsSelected,
    activitiesSelected,
    isCancelled,
    updateProgress,
    currency,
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

export const tallyInvoices = (
  invoicesUnfiltered: readonly InvoiceComposite[],
  exclude: ReadonlySet<string>,
  bucketing: "owner" | "realty" | "item",
  startDate: Moment,
  endDate: Moment
): ReportInvoiceTally => {
  const invoices = invoicesUnfiltered.filter((i) => !exclude.has(i.id))
  const invoiceCount = new Set(invoices.map((i) => i.id)).size
  const clientCount = new Set(invoices.map((i) => i.client.id)).size
  const realtyCount = new Set(
    invoices
      .map((i) => [...i.bookings.map((b) => b.realty.id), ...i.activities.map((a) => a.realty.id)])
      .reduce((a, b) => a.concat(b), [])
  ).size
  const buckets = new Set<string>()
  const bookingCount = invoices.map((i) => i.bookings.length).reduce((a, b) => a + b, 0)
  const activityCount = invoices.map((i) => i.activities.length).reduce((a, b) => a + b, 0)
  const bookingsOutOfRangeButIncluded = invoices
    .map((i) =>
      i.bookings
        .map((b) => ({ ...b, client: i.client }))
        .filter((b) => !isBookingBetween(b, startDate, endDate))
    )
    .reduce((a, b) => a.concat(b), [])
  const activitiesOutOfRangeButIncluded = invoices
    .map((i) =>
      i.activities
        .map((a) => ({ ...a, client: i.client }))
        .filter((a) => !isActivityBetween(a, startDate, endDate))
    )
    .reduce((a, b) => a.concat(b), [])
  console.log({ bookingsOutOfRangeButIncluded, activitiesOutOfRangeButIncluded })
  invoices.forEach((i) => {
    i.bookings.forEach((b) =>
      buckets.add(bucketing === "realty" ? b.realty.id : bucketing === "owner" ? i.client.id : b.id)
    )
    i.activities.forEach((a) =>
      buckets.add(
        bucketing === "realty"
          ? a.realty.id
          : bucketing === "owner"
            ? i.client.id
            : a.invoiceActivityId
      )
    )
  })
  let error: string | null = null
  if (bucketing === "item" && activityCount + bookingCount !== buckets.size) {
    error = `bad tally: ${activityCount + bookingCount} ${pl("line item", clientCount)} != ${
      buckets.size
    }`
  } else if (bucketing === "owner" && clientCount !== buckets.size) {
    error = `bad tally: ${clientCount} ${pl("client", clientCount)} != ${buckets.size}`
  } else if (bucketing === "realty" && realtyCount !== buckets.size) {
    error = `bad tally: ${realtyCount} realt${ifPlural(realtyCount, "ies", "y")} != ${buckets.size}`
  } else if (bookingCount !== invoices.map((i) => i.bookings.length).reduce((a, b) => a + b, 0)) {
    error = `bad tally: ${bookingCount} ${pl("booking", bookingCount)} != ${invoices
      .map((i) => i.bookings.length)
      .reduce((a, b) => a + b, 0)}`
  }
  return { invoiceCount, bookingCount, activityCount, buckets, error }
}
