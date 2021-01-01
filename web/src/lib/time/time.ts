export type TimeRange = { startTs: number; endTs: number }

export const tsToDateStr = (t: number): string => new Date(t).toLocaleDateString()

export const timeRangeToDateStr = (r: TimeRange): string => {
  const longString = `${tsToDateStr(r.startTs)} - ${tsToDateStr(r.endTs)}`
  if (r.startTs > r.endTs) {
    return longString
  }
  const year = new Date(r.startTs).getFullYear()
  if (new Date(r.endTs).getFullYear() - year > 1) {
    return longString
  }
  if (!longString.indexOf(`/${year}`)) {
    return longString
  }
  const withoutYear = longString.replaceAll(`/${year}`, "")
  const now = new Date()
  const oneMonthAgo = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 31)
  if (year === oneMonthAgo.getFullYear()) {
    return withoutYear
  }
  return `[${year}] ${withoutYear}`
}

export const compareTimeRange = (r1: TimeRange, r2: TimeRange): number => {
  const startsCompared = compareTs(r1.startTs, r2.startTs)
  if (startsCompared !== 0) {
    return startsCompared
  }
  return compareTs(r1.endTs, r2.endTs)
}

const compareTs = (t1: number, t2: number): number => {
  if (t1 > t2) {
    return 1
  }
  if (t2 > t1) {
    return -1
  }
  return 0
}
