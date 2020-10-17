import {
  Booking as BookingKtg,
  HostfullyBookingLead,
  HostfullyBookingOrder,
  Maybe,
} from "../../../generated/graphql"
import { stringToCents } from "../../money/money"
import Booking, { BookingMeta, SYNTHETIC_MYSTERY_FEE } from "../../../entity/booking"
import { be } from "../../nulls"
import { tsToDateStr } from "../../time/time"

export const getFees = (b: Pick<HostfullyBookingOrder, "blob">): ReadonlyMap<string, number> => {
  const topLevelFeesOptional = [
    "taxAmount",
    "channelCommission",
    "cleaningFeeAmount",
    "extraGuestFeeAmount",
    "cleaningFeeTaxAmount",
    "securityDepositAmount",
  ]
  const nestedFeesRequired = ["Airbnb Host Service Fee"]
  // Hostfully repeats fee names. We handle that by putting a counter after duplicated names.
  const feesByName: Map<string, Array<number>> = new Map<string, Array<number>>()
  topLevelFeesOptional.forEach((name) => {
    if (!b.blob[name]) {
      return
    }
    const fee = stringToCents(b.blob[name])
    if (fee === 0) {
      return
    }
    feesByName.set(name, [fee])
  })
  nestedFeesRequired.forEach((name) => {
    if (!b.blob.orderFees[name]) {
      feesByName.set(name, [0])
      return
    }
    const fee = stringToCents(b.blob.orderFees[name])
    if (fee === 0) {
      feesByName.set(name, [0])
      return
    }
    if (!feesByName.has(name)) {
      feesByName.set(name, [fee])
    } else {
      feesByName.get(name)?.push(fee)
    }
  })
  const feeByName = new Map<string, number>()
  feesByName.forEach((fees, name) => {
    if (fees.length > 1) {
      fees.forEach((fee, index) => {
        feeByName.set(name + " " + (index + 1), fee)
      })
    } else {
      feeByName.set(name, fees[0])
    }
  })
  feeByName.set(SYNTHETIC_MYSTERY_FEE, stringToCents(b.blob.total) - stringToCents(b.blob.subTotal))
  return feeByName
}

type BookingFromKtg = Pick<BookingKtg, "id" | "start_ts" | "end_ts"> & {
  hostfully_booking_lead?: Maybe<Pick<HostfullyBookingLead, "blob">>
  hostfully_booking_order?: Maybe<Pick<HostfullyBookingOrder, "blob">>
}

export const bookingFromKtg = (b: BookingFromKtg): Booking => {
  const order = be(b.hostfully_booking_order)
  const lead = be(b.hostfully_booking_lead)
  const startTs = new Date(b.start_ts).getTime()
  const endTs = new Date(b.end_ts).getTime()
  return {
    id: b.id,
    kind: "booking",
    meta: BookingMeta,
    startTs,
    endTs,
    range: { startTs, endTs },
    revenueCents: stringToCents(order.blob.subTotal),
    feeCentsByName: getFees(order),
    status: lead.blob.status || "UNKNOWN",
    name: `Booking from ${tsToDateStr(startTs)} to ${tsToDateStr(endTs)}`,
    guest: `${lead.blob.firstName || ""} ${lead.blob.lastName || ""}`.trim(),
  }
}
