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
  return {
    headers,
  }
}
