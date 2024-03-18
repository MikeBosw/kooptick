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
  readonly realtyId: string | undefined
  readonly invoiceNumber: number
}

/**
 * Check if the given invoice exists. In other words, checks that whenBeginsToExist is either null or in the past, and
 * that the invoice has not been deleted.
 *
 * @param {Invoice} i - the invoice to check
 * @return {boolean} true if the invoice has existed, false otherwise
 */
export function doesExist(i: Invoice) {
  return !i.deleted && (i.whenBeginsToExist === null || i.whenBeginsToExist.isBefore(moment()))
}

/**
 * Check if the given invoice has ever existed. Strange as it may sound. In other words, checks that whenBeginsToExist
 * is either null or in the past.
 *
 * @param {Invoice} i - the invoice to check
 * @return {boolean} true if the invoice has existed, false otherwise
 */
export function hasExisted(i: Invoice): boolean {
  return i.whenBeginsToExist === null || i.whenBeginsToExist.isBefore(moment())
}
