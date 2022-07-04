import moment, { Moment } from "moment"

export const parseDatesRouteHash = (text: string): { from: Moment; to: Moment } | undefined => {
  const re = /([0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9])-([0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9])/
  const match = text.match(re)
  if (!match) {
    return undefined
  }
  const [start, end] = [match[1], match[2]]
  if (start > end) {
    return undefined
  }
  return { from: moment(start, "YYYYMMDD"), to: moment(end, "YYYYMMDD") }
}
