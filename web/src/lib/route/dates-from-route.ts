import moment, { Moment } from "moment"

export const parseDatesRouteHash = (
  text: string,
  timeZone: string
): { from: Moment; to: Moment } | undefined => {
  const re = /([0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9])-([0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9])/
  const match = text.match(re)
  if (!match) {
    return undefined
  }
  const [start, end] = [match[1], match[2]]
  if (start > end) {
    return undefined
  }
  return {
    from: moment(start, "YYYYMMDD", timeZone),
    to: moment(end, "YYYYMMDD", timeZone).add(1, "day").subtract(2, "seconds"),
  }
}

/** Returns a suffix that can be added to the current route URL to save a date selection. */
export const hashFromDates = ({ from, to }: { from: Moment; to: Moment }): string => {
  return `#${from?.format("YYYYMMDD")}-${to?.format("YYYYMMDD")}`
}
