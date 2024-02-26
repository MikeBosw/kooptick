import InvoiceStub from "../../entity/invoice-stub"
import Realty from "../../entity/realty"

export type Reject = { reason: string }

export type Result<T> = (T & { reason?: undefined }) | Reject

interface ActivityCsvHeaders {
  readonly headers: readonly string[]
  readonly likelyCostHeader: CsvHeader | undefined
  readonly likelyPropertyAddressHeader: CsvHeader | undefined
  readonly likelyPropertyNameHeader: CsvHeader | undefined
  readonly likelyDescriptionHeader: CsvHeader | undefined
}

export type ActivityCsvPrep = ActivityCsvHeaders

interface CsvHeader {
  readonly name: string
  readonly index: number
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

export const inferColumnMeanings = (
  headers: readonly string[],
  rows: readonly (readonly string[])[],
  realties: readonly Realty[]
): Result<ActivityCsvPrep> => {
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
      if (addresses.has(cell)) {
        increment(addressHitByCol, i)
      }
      if (names.has(cell)) {
        increment(nameHitByCol, i)
      }
      if (cell.match(/^[$]?-?\d*([.]\d+)$/) || cell.match(/^-?[$]?\d*([.]\d+)$/)) {
        const asFloat = Number.parseFloat(cell.replace("$", ""))
        if (!Number.isNaN(asFloat) && asFloat !== 0) {
          increment(dollarHitByCol, i)
          if (asFloat < 0) {
            increment(negativeDollarHitByCol, i)
          }
        } else if (dollarHitByCol.has(i) && warnings < 3) {
          warnings += 1
          console.warn(
            "mixed-type column, found non-parseable dollar value in seemingly dollar column: ",
            i,
            cell
          )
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
  const toHeader = (index: number | undefined): CsvHeader | undefined => {
    if (index === undefined) {
      return undefined
    }
    return { name: headers[index], index: index }
  }
  let likelyCostHeader: CsvHeader | undefined
  if (bestDollarHits.length > 0) {
    likelyCostHeader = toHeader(bestDollarHits[0][0])
  } else {
    if (bestOtherNumericHits.length === 0) {
      likelyCostHeader = undefined
    } else {
      likelyCostHeader = toHeader(bestOtherNumericHits[0][0])
    }
  }
  const likelyPropertyAddressHeader = toHeader(
    bestAddressHits.length > 0 ? bestAddressHits[0][0] : undefined
  )
  const likelyPropertyNameHeader = toHeader(
    bestNameHits.length > 0 ? bestNameHits[0][0] : undefined
  )
  let likelyDescriptionHeader: CsvHeader | undefined
  for (const word in ["description", "notes", "note", "summary", "detail", "details"]) {
    if (headersLower.has(word)) {
      likelyDescriptionHeader = headersLower.get(word)
      break
    }
  }
  return {
    headers,
    likelyCostHeader,
    likelyPropertyAddressHeader,
    likelyPropertyNameHeader,
    likelyDescriptionHeader,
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

export const prepareActivityUpload = async (
  invoices: readonly InvoiceStub[],
  realties: readonly Realty[],
  text: string
): Promise<Result<ActivityCsvPrep>> => {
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
  return inferColumnMeanings(headers, rows, realties)
}
