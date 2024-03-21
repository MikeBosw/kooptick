import Realty, { RealtyLite } from "../../entity/realty"
import { dollarStringToCents } from "../money/money"
import { AUTH0_BYPASS, IMPERSONATION_DEBUG_MODE } from "../auth/auth-dev"
import moment, { Moment, unix } from "moment/moment"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"
import { Env } from "../env/env"

export type Reject = { reason: string }

export type Result<T> = (T & { reason?: undefined }) | Reject

export interface ActivityCsvHeadersProposal {
  readonly headers: readonly string[]
  readonly likelyAmountHeader: CsvHeader | undefined
  readonly likelyRealtyAddressHeader: CsvHeader | undefined
  readonly likelyRealtyNameHeader: CsvHeader | undefined
  readonly likelyNoteHeader: CsvHeader | undefined
  readonly likelyDateHeader: CsvHeader | undefined
  readonly rows: CsvRows
}

export type FieldMatching<T, V> = { [K in keyof T]: T[K] extends V ? K : never }[keyof T]

export const MANDATORY_ACTIVITY_HEADERS: readonly FieldMatching<
  ActivityCsvHeadersDraft,
  CsvHeader | undefined
>[] = ["dateHeader", "amountHeader", "noteHeader", "realtyHeader1"]

export interface ActivityCsvHeaders {
  readonly headers: readonly string[]
  readonly amountHeader: CsvHeader
  readonly realtyHeader1: CsvHeader
  readonly realtyHeader2: CsvHeader | undefined
  readonly noteHeader: CsvHeader
  readonly dateHeader: CsvHeader
  readonly rows: CsvRows
}

export interface ActivityFromCsv {
  readonly amount: number
  readonly note: string
  readonly when: Moment
  readonly realtyId: string
  readonly invoiceId: string
  readonly duplicate: boolean
  readonly row: number
  readonly cells: readonly string[]
}

export interface CsvHeader {
  readonly name: string
  readonly index: number
}

type FieldsCanBeUndefined<T> = { [K in keyof T]: T[K] | undefined }

export type ActivityCsvHeadersDraft = FieldsCanBeUndefined<ActivityCsvHeaders> &
  Pick<ActivityCsvHeaders, "headers" | "rows">

export function toHeadersDraft(proposal: ActivityCsvHeadersProposal): ActivityCsvHeadersDraft {
  return {
    headers: proposal.headers,
    rows: proposal.rows,
    realtyHeader1: proposal.likelyRealtyNameHeader || proposal.likelyRealtyAddressHeader,
    realtyHeader2: proposal.likelyRealtyNameHeader ? proposal.likelyRealtyAddressHeader : undefined,
    amountHeader: proposal.likelyAmountHeader,
    noteHeader: proposal.likelyNoteHeader,
    dateHeader: proposal.likelyDateHeader,
  }
}

interface RowsResult {
  readonly rows: readonly string[][]
}

const parseRows = (headers: string[], lines: string[]): Result<RowsResult> => {
  const rows: string[][] = []
  for (const [number, line] of lines.slice(1).entries()) {
    if (line.trim().length === 0) {
      continue
    }
    const rowMaybe = lineToRow(line)
    if ("reason" in rowMaybe) {
      return { reason: `Row ${number + 2}: ${rowMaybe.reason}` }
    }
    const { row } = rowMaybe
    if (row.length !== headers.length) {
      console.error(
        `Row ${number + 2} has ${row.length} columns, expected ${headers.length}: ${line}`
      )
      return { reason: `Row ${number + 2} has ${row.length} columns, expected ${headers.length}.` }
    }
    rows.push(row)
  }
  return { rows }
}

const increment = <T>(map: Map<T, number>, index: T): void => {
  map.set(index, (map.get(index) || 0) + 1)
}

type CsvRows = readonly (readonly string[])[]

/**
 * Takes a string as an input and checks if it can be parsed into a non-zero dollar amount. If the string can be parsed
 * into a non-zero dollar amount, returns the parsed float value. Otherwise, returns false.
 */
export function parseNonZeroDollars(cell: string): false | number {
  if (!cell.match(/^[$]?-?\d*([.]\d+)$/) && !cell.match(/^-?[$]?\d*([.]\d+)$/)) {
    return false
  }
  const asFloat = Number.parseFloat(cell.replace("$", ""))
  if (Number.isNaN(asFloat) || asFloat === 0) {
    return false
  }
  return asFloat
}

function seemsLikeDate(cell: string): boolean {
  return !!(cell.match(/\d{4}-\d{2}-\d{2}/) || cell.replace(" ", "").match(/\d{2}\/\d{2}/))
}

function isValidActivityDate(when: moment.Moment) {
  return when.isValid() && when.unix() > moment().subtract(1, "year").unix()
}

export const inferColumnMeanings = (
  headers: readonly string[],
  rows: CsvRows,
  realties: readonly Realty[]
): Result<ActivityCsvHeadersProposal> => {
  const headersLower = new Map<string, CsvHeader>()
  const duplicates = new Set<string>()
  for (let i = 0; i < headers.length; i++) {
    const h = headers[i]
    if (headersLower.has(h)) {
      duplicates.add(h)
      continue
    }
    headersLower.set(h.toLowerCase(), { name: h, index: i })
  }
  if (duplicates.size > 0) {
    return {
      reason: "These columns are duplicated: " + Array.from(duplicates).join(", "),
    }
  }
  const addresses = new Set<string>()
  const names = new Set<string>()
  const addressHitByCol = new Map<number, number>()
  const nameHitByCol = new Map<number, number>()
  const dollarHitByCol = new Map<number, number>()
  const negativeDollarHitByCol = new Map<number, number>()
  const nonDollarHitByCol = new Map<number, number>()
  const dateHitByCol = new Map<number, Set<number>>()
  for (const realty of realties) {
    addresses.add(realty.address.concise.trim())
    names.add(realty.name.trim())
  }
  let warnings = 0
  for (const row of rows) {
    for (let i = 0; i < row.length; i++) {
      const cell = row[i]
      if (!cell) {
        continue
      }
      if (seemsLikeDate(cell)) {
        const when: Moment = moment(cell)
        if (isValidActivityDate(when)) {
          const found = dateHitByCol.get(i) || new Set<number>()
          found.add(when.unix())
          dateHitByCol.set(i, found)
        }
      }
      if (addresses.has(cell)) {
        increment(addressHitByCol, i)
      }
      if (names.has(cell)) {
        increment(nameHitByCol, i)
      }
      const asDollarsMaybe = parseNonZeroDollars(cell)
      if (asDollarsMaybe !== false) {
        const asDollars = asDollarsMaybe
        increment(dollarHitByCol, i)
        if (asDollars < 0) {
          increment(negativeDollarHitByCol, i)
        }
      } else if (dollarHitByCol.has(i) && warnings < 3) {
        warnings += 1
        console.warn(
          "mixed-type column, found non-dollar-format value in seemingly dollar column: ",
          i,
          cell
        )
      }
      if (Number.isInteger(Number.parseInt(cell))) {
        increment(nonDollarHitByCol, i)
      }
    }
  }
  const bestDollarHits = Array.from(dollarHitByCol.entries()).sort(
    (a, b) =>
      b[1] +
      (negativeDollarHitByCol.get(b[0]) || 0) -
      (a[1] + (negativeDollarHitByCol.get(a[0]) || 0))
  )
  const bestOtherNumericHits = Array.from(nonDollarHitByCol.entries()).sort((a, b) => b[1] - a[1])
  const bestAddressHits = Array.from(addressHitByCol.entries()).sort((a, b) => b[1] - a[1])
  const bestNameHits = Array.from(nameHitByCol.entries()).sort((a, b) => b[1] - a[1])
  const bestDateHits = Array.from(dateHitByCol.entries()).sort((a, b) => b[1].size - a[1].size)
  const toHeader = (index: number | undefined): CsvHeader | undefined => {
    if (index === undefined) {
      return undefined
    }
    return { name: headers[index], index: index }
  }
  let likelyAmountHeader: CsvHeader | undefined
  if (bestDollarHits.length > 0) {
    likelyAmountHeader = toHeader(bestDollarHits[0][0])
  } else {
    if (bestOtherNumericHits.length === 0) {
      likelyAmountHeader = undefined
    } else {
      likelyAmountHeader = toHeader(bestOtherNumericHits[0][0])
    }
  }
  const likelyRealtyAddressHeader = toHeader(
    bestAddressHits.length > 0 ? bestAddressHits[0][0] : undefined
  )
  const likelyRealtyNameHeader = toHeader(bestNameHits.length > 0 ? bestNameHits[0][0] : undefined)
  const likelyDateHeader = toHeader(bestDateHits.length > 0 ? bestDateHits[0][0] : undefined)
  let likelyNoteHeader: CsvHeader | undefined
  let likelyNoteHeaderCount = -1
  for (const word of [
    "description",
    "notes",
    "note",
    "summary",
    "detail",
    "details",
    "comment",
    "comments",
    "reason",
    "expense",
    "name",
    "item",
    "label",
  ]) {
    for (let i = 0; i < headers.length; i++) {
      const header: CsvHeader = { index: i, name: headers[i] }
      if (header.name.toLowerCase().indexOf(word) < 0) {
        continue
      }
      if (
        likelyRealtyAddressHeader?.index !== header.index &&
        likelyRealtyNameHeader?.index !== header.index &&
        likelyAmountHeader?.index !== header.index
      ) {
        const populated = rows.map((r) => r[header.index]).filter((s) => !!s && s.length > 3).length
        console.log(`population for header "${header.name}":`, { populated })
        if (populated > likelyNoteHeaderCount) {
          if (!populated && !!AUTH0_BYPASS) {
            console.log("found candidate for note header, but column is empty:", { header })
            continue
          }
          likelyNoteHeader = header
          likelyNoteHeaderCount = populated
        }
      }
    }
  }
  if (IMPERSONATION_DEBUG_MODE) {
    if (!likelyNoteHeader) {
      console.log("note/desc header not found in:", { headersLower })
    }
    if (!likelyDateHeader) {
      console.log("date header not found in:", { headersLower, dateHitByCol })
    }
  }

  return {
    headers,
    likelyAmountHeader,
    likelyRealtyAddressHeader,
    likelyRealtyNameHeader,
    likelyNoteHeader,
    likelyDateHeader,
    rows,
  }
}

export const lineToRow = (line: string): Result<{ row: string[] }> => {
  const cleaned = line.trim().replace("\\\"", "")
  if (Array.from(cleaned.matchAll(/"/g)).length % 2 === 1) {
    return { reason: "unbalanced quotes" }
  }
  if (cleaned.match(/[^,]""/g) || cleaned.match(/""[^,]/g)) {
    return { reason: "quotes not next to comma" }
  }
  const row: string[] = []
  let openQuote: number | null = null
  let lastSeparator = -1
  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned.charAt(i)
    if (char === "\"") {
      if (openQuote === null) {
        openQuote = i
      } else {
        row.push(cleaned.substring(openQuote + 1, i))
        openQuote = null
        lastSeparator = i + 1
      }
      continue
    }
    if (char === ",") {
      if (lastSeparator === i) {
        continue
      }
      if (openQuote === null) {
        row.push(cleaned.substring(lastSeparator + 1, i).trim())
        lastSeparator = i
      }
    }
  }
  if (lastSeparator <= cleaned.length - 1) {
    row.push(cleaned.substring(lastSeparator + 1).trim())
  }
  return { row }
}

function parseAmountCents(amount: string): number | undefined {
  if (amount.trim() === "") {
    return undefined
  }
  if (amount.indexOf("$") >= 0) {
    const sign = amount.indexOf("-") >= 0 ? -1 : 1
    return sign * dollarStringToCents(amount.replace("$", "").replace("-", ""))
  }
  if (amount.indexOf(".") >= 0) {
    const sign = amount.indexOf("-") >= 0 ? -1 : 1
    return sign * dollarStringToCents(amount.replace("-", ""))
  }
  const parsed = parseFloat(amount)
  if (isNaN(parsed)) {
    return undefined
  }
  return Math.round(parsed * 100)
}

const UNSPECIFIED = "<unspecified>"

function getClientRealtyKey(invoice: InvoiceStubActivities): {
  realtyId: string
  clientId: string
} {
  const clientId = invoice.client.id
  const realtyId = invoice.realtyId || UNSPECIFIED
  return { realtyId, clientId }
}

export type PartialActivity = Omit<
  FieldsCanBeUndefined<ActivityFromCsv> & Pick<ActivityFromCsv, "row" | "cells">,
  "duplicate"
> & { duplicate?: undefined }

export type ActivityCsvHeadersLite = Omit<ActivityCsvHeaders, "rows" | "headers" | "realtyHeader2">

export type ActivitiesFromCsv = {
  headers: ActivityCsvHeadersLite
  activityByInvoice: ReadonlyMap<InvoiceStubActivities, ActivityFromCsv[]>
  activitiesIncomplete: ReadonlyMap<number, PartialActivity>
  excluded: ReadonlySet<ActivityFromCsv["row"]>
}

export const parseActivityUpload = async (
  realties: readonly RealtyLite[],
  text: string
): Promise<Result<ActivityCsvHeadersProposal>> => {
  const lines = text.split("\n")
  if (lines.length === 0) {
    return { reason: "Empty file." }
  }
  if (lines.length === 1) {
    return { reason: "File has just one line. Expected a header followed by rows of data." }
  }
  const headersMaybe = lineToRow(lines[0])
  if (headersMaybe.reason !== undefined) {
    return headersMaybe
  }
  const headers = headersMaybe.row
  if (headers.length === 0) {
    return { reason: "Empty header line." }
  }
  const parsed = parseRows(headers, lines)
  if (parsed.reason !== undefined) {
    return parsed
  }
  const rows = parsed.rows
  const meaningsMaybe = inferColumnMeanings(headers, rows, realties)
  if (meaningsMaybe.reason !== undefined) {
    return meaningsMaybe
  }
  return { ...meaningsMaybe, rows }
}

export const cleanRealtyLabel = (label: string): string =>
  label
    .replaceAll(".", "")
    .replaceAll(/[^a-zA-Z0-9#:()]/g, " ")
    .replaceAll(/( )+/g, " ")
    .trim()
    .toLowerCase()

function alreadyHas(invoice: InvoiceStubActivities, activity: Omit<ActivityFromCsv, "duplicate">) {
  return !!invoice.activities.find((a) => {
    return (
      a.name.trim().toLowerCase() === activity.note.trim().toLowerCase() &&
      a.realty.id === activity.realtyId &&
      a.costCents === activity.amount
    )
  })
}

function invoiceMidDate(invoice: InvoiceStubActivities): Moment | undefined {
  if (!invoice.intendedStartOfBookings || !invoice.intendedEndOfBookings) {
    return undefined
  }
  const end = invoice.intendedEndOfBookings.unix()
  const start = invoice.intendedStartOfBookings.unix()
  const mid = (end + start) / 2
  return unix(mid)
}

function getWordMap(realtyByLabel: Map<string, RealtyLite>): Map<string, RealtyLite[]> {
  const wordMap = new Map<string, RealtyLite[]>()
  const all = Array.from(realtyByLabel.entries())
  for (const [labelRaw, realty] of all) {
    const label = cleanRealtyLabel(labelRaw)
    if (label !== labelRaw) {
      if (Env.dev) {
        throw new Error(`unclean realty label: ${labelRaw} !== ${label}`)
      } else {
        console.error(`unclean realty label: ${labelRaw} !== ${label}`)
      }
    }
    const words = label.split(" ")
    for (const word of words) {
      if (word === "ave" || word === "st") {
        continue
      }
      const realties = wordMap.get(word) || []
      realties.push(realty)
      wordMap.set(word, realties)
    }
  }
  return wordMap
}

function findRealtyFuzzyMatch(
  realtyLabel: string,
  realtyByWord: Map<string, RealtyLite[]>
): RealtyLite | undefined {
  const words = realtyLabel.split(" ")
  const all = new Set<RealtyLite["id"]>()
  let singular: RealtyLite | undefined = undefined
  let singularMatchCount = 0
  for (const word of words) {
    const realties = realtyByWord.get(word)
    if (!realties) {
      continue
    }
    if (realties.length === 1) {
      if (!singular) {
        singular = realties[0]
        singularMatchCount += 1
      } else if (singular.id !== realties[0].id) {
        singular = undefined
        break
      } else {
        singularMatchCount += 1
      }
    } else {
      realties.forEach((r) => all.add(r.id))
    }
  }
  if (singular && (all.has(singular.id) || singularMatchCount > 1)) {
    return singular
  }
  return undefined
}

export const prepareActivityUpload = (
  headers: ActivityCsvHeaders & { rows: CsvRows },
  invoices: readonly InvoiceStubActivities[],
  realties: readonly RealtyLite[]
): ActivitiesFromCsv => {
  const invoiceByClientAndRealtyId = new Map<string, InvoiceStubActivities[]>()
  for (const invoice of invoices) {
    const key = getClientRealtyKey(invoice)
    const invoicesForKey = invoiceByClientAndRealtyId.get(JSON.stringify(key)) || []
    invoicesForKey.push(invoice)
    invoiceByClientAndRealtyId.set(JSON.stringify(key), invoicesForKey)
  }
  const activityByInvoice = new Map<InvoiceStubActivities, ActivityFromCsv[]>()
  const activitiesIncomplete = new Map<number, PartialActivity>()
  {
    const rows = headers.rows
    const realtyByName = toRealtiesByName(realties)
    const realtyByAddr = toRealtiesByAddr(realties)
    const realtyByNameWord: Map<string, RealtyLite[]> = getWordMap(realtyByName)
    const realtyByAddrWord: Map<string, RealtyLite[]> = getWordMap(realtyByAddr)
    const amountHeader = headers.amountHeader
    const realtyHeader1 = headers.realtyHeader1
    const realtyHeader2 = headers.realtyHeader2
    const noteHeader = headers.noteHeader
    const dateHeader = headers.dateHeader
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const rowIndex = i + 1 // count the header
      const realtyLabel1 = cleanRealtyLabel(row[realtyHeader1.index])
      const realtyLabel2 = realtyHeader2 && cleanRealtyLabel(row[realtyHeader2.index])
      // it'd be nice to have a bit more fuzzy matching, be it GPT or string distance
      const realtyDirect =
        realtyByName.get(realtyLabel1) ||
        realtyByAddr.get(realtyLabel1) ||
        (realtyLabel2 && (realtyByName.get(realtyLabel2) || realtyByAddr.get(realtyLabel2))) ||
        undefined
      const realty =
        realtyDirect ||
        findRealtyFuzzyMatch(realtyLabel1, realtyByNameWord) ||
        findRealtyFuzzyMatch(realtyLabel1, realtyByAddrWord) ||
        (realtyLabel2 && findRealtyFuzzyMatch(realtyLabel2, realtyByAddrWord)) ||
        (realtyLabel2 && findRealtyFuzzyMatch(realtyLabel2, realtyByNameWord))
      const realtyId = realty && realty.id
      const amount = parseAmountCents(row[amountHeader.index])
      const note = row[noteHeader.index].trim() || undefined
      let invoice: InvoiceStubActivities | undefined = undefined
      if (realty) {
        const clientId = realty.clientId
        const invoiceForClient = invoiceByClientAndRealtyId.get(
          JSON.stringify({ realtyId: UNSPECIFIED, clientId })
        )
        const invoiceForRealty = invoiceByClientAndRealtyId.get(
          JSON.stringify({ realtyId, clientId })
        )
        const invoices = invoiceForRealty || invoiceForClient
        if (invoices?.length === 1) {
          invoice = invoices[0]
        }
      }
      const when =
        (row[dateHeader.index] &&
          isValidActivityDate(moment(row[dateHeader.index])) &&
          moment(row[dateHeader.index])) ||
        (invoice && invoiceMidDate(invoice))
      // a blank note, invoice, date, or realty id is an error; and a zero amount is maybe also weird
      if (!amount || !realty || !invoice || !realtyId || !note || !when) {
        const partialActivity = {
          realtyId,
          amount,
          note,
          when,
          invoiceId: invoice?.id,
          cells: row,
          row: rowIndex,
        }
        activitiesIncomplete.set(rowIndex, partialActivity)
        continue
      }
      const activity: Omit<ActivityFromCsv, "duplicate"> = {
        amount,
        note,
        when,
        realtyId,
        invoiceId: invoice.id,
        cells: row,
        row: rowIndex,
      }
      const duplicate = alreadyHas(invoice, activity)
      const activities = activityByInvoice.get(invoice) || []
      activities.push({ ...activity, duplicate })
      console.log({ invoice: invoice.invoiceNumber, activities })
      activityByInvoice.set(invoice, activities)
    }
  }
  return {
    headers: {
      dateHeader: headers.dateHeader,
      noteHeader: headers.noteHeader,
      amountHeader: headers.amountHeader,
      realtyHeader1: headers.realtyHeader1,
    },
    activityByInvoice,
    activitiesIncomplete,
    excluded: new Set(),
  }
}

function toRealtiesByName(realties: readonly RealtyLite[]) {
  const result = new Map(
    realties.filter((r) => !r.archived).map((r) => [cleanRealtyLabel(r.name), r])
  )
  realties
    .filter((r) => r.archived)
    .forEach((r) => {
      const name = cleanRealtyLabel(r.name)
      if (result.has(name)) {
        return
      }
      result.set(name, r)
    })
  return result
}

function toRealtiesByAddr(realties: readonly RealtyLite[]) {
  const result = new Map(
    realties.filter((r) => !r.archived).map((r) => [cleanRealtyLabel(r.address.concise), r])
  )
  realties
    .filter((r) => r.archived)
    .forEach((r) => {
      const addr = cleanRealtyLabel(r.address.concise)
      if (result.has(addr)) {
        return
      }
      result.set(addr, r)
    })
  return result
}

export function toRealtyById(realties: readonly RealtyLite[]) {
  const map = new Map(realties.filter((r) => !r.archived).map((r) => [r.id, r]))
  realties
    .filter((r) => r.archived)
    .forEach((r) => {
      if (map.has(r.id)) {
        return
      }
      map.set(r.id, r)
    })
  return map
}
