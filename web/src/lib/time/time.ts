export type TimeRange = { startTs: number; endTs: number }

export const tsToDateStr = (t: number): string => new Date(t).toLocaleDateString()

export const timeRangeToDateStr = (r: TimeRange): string => {
  return `${tsToDateStr(r.startTs)} to ${tsToDateStr(r.endTs)}`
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
