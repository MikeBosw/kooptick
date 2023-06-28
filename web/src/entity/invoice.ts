import { Moment } from "moment"
import moment from "moment/moment"

export default interface Invoice {
  readonly id: string
  readonly archived: boolean
  readonly deleted: boolean
  readonly whenBeginsToExist: Moment | null
  readonly reportable: boolean
  readonly name: string
  readonly date: number
  readonly intendedStartOfBookings: Moment | null
  readonly intendedEndOfBookings: Moment | null
}

export function doesExist(i: Invoice) {
  return !i.deleted && (i.whenBeginsToExist === null || i.whenBeginsToExist.isBefore(moment()))
}
