import { Moment } from "moment"

export default interface Invoice {
  readonly id: string
  readonly archived: boolean
  readonly deleted: boolean
  readonly name: string
  readonly date: number
  readonly intendedStartOfBookings: Moment | null
  readonly intendedEndOfBookings: Moment | null
  readonly whenLastViewed: Moment | null
}
