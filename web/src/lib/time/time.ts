import { Moment, MomentTimezone } from "moment"
import moment from "moment/moment"
import { AUTH0_BYPASS } from "../auth/auth-dev"

export type TimeRange = { startTs: number; endTs: number }

export const tsToDateStr = (t: number): string => new Date(t).toLocaleDateString()

export const timeRangeToDateStr = (r: TimeRange): string => {
  const longString = `${tsToDateStr(r.startTs)} - ${tsToDateStr(r.endTs)}`
  if (r.startTs > r.endTs) {
    return longString
  }
  const start = new Date(r.startTs)
  const year = start.getFullYear()
  if (new Date(r.endTs).getFullYear() - year > 1) {
    return longString
  }
  if (!longString.indexOf(`/${year}`)) {
    return longString
  }
  const withoutYear = longString.replaceAll(`/${year}`, "")
  const now = new Date()
  if (year == now.getFullYear()) {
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

export const DEFAULT_TIME_ZONE = AUTH0_BYPASS
  ? "America/Chicago"
  : Intl.DateTimeFormat().resolvedOptions().timeZone

export function getNow(timeZone: string): Moment {
  return moment.tz(moment().toISOString(true), timeZone)
}

export function normalizeToYearMonthDate<T extends Moment | null>(
  date: T,
  timeZone: string,
  side: "start" | "end"
): T {
  if (date === null) {
    return date
  }
  const iso = date.clone().startOf("day").toISOString(true)
  const startOfDay = moment.tz(iso, timeZone)
  if (side === "start") {
    return startOfDay as T
  } else {
    return startOfDay.endOf("day") as T
  }
}
