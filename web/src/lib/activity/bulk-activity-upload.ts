import InvoiceStub from "../../entity/invoice-stub"
import Realty from "../../entity/realty"

export interface ActivityUploadResult {
  readonly headers: readonly string[]
  readonly likely_cost_header?: string
  readonly likely_property_address_header?: string
  readonly likely_property_name_header?: string
  readonly reason?: undefined
}

export interface ActivityUploadReject {
  readonly reason: string
}

export const prepareActivityUpload = async (
  invoices: readonly InvoiceStub[],
  realties: readonly Realty[],
  text: string
): Promise<ActivityUploadResult | ActivityUploadReject> => {
  const lines = text.split("\n")
  if (lines.length === 0) {
    return { reason: "Empty file." }
  }
  if (lines.length === 1) {
    return { reason: "File has just one line. Expected a header followed by rows of data." }
  }
  const headers = lines[0].split(",")
  if (headers.length === 0) {
    return { reason: "Empty header line." }
  }
  for (const [number, line] of lines.slice(1).entries()) {
    if (line.trim().length === 0) {
      continue
    }
    const row = line.split(",")
    if (row.length !== headers.length) {
      console.error(
        `Row ${number + 2} has ${row.length} columns, expected ${headers.length}: ${line}`
      )
      return { reason: `Row ${number + 2} has ${row.length} columns, expected ${headers.length}.` }
    }
  }
  return {
    headers,
  }
}
