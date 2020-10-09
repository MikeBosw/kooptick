import {
  Booking as BookingKtg,
  Hostfully_Booking_Lead,
  Hostfully_Booking_Order,
  Maybe,
} from "../../../generated/graphql"
import { stringToCents } from "../../money/money"
import Booking, { BookingMeta, SYNTHETIC_MYSTERY_FEE } from "../../../entity/booking"
import { be } from "../../nulls"

export const getFees = (b: Pick<Hostfully_Booking_Order, "blob">): ReadonlyMap<string, number> => {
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

type BookingFromKtg = { __typename?: "booking" } & Pick<
  BookingKtg,
  "id" | "start_ts" | "end_ts"
> & {
    hostfully_booking_lead?: Maybe<
      { __typename?: "hostfully_booking_lead" } & Pick<Hostfully_Booking_Lead, "blob">
    >
    hostfully_booking_order?: Maybe<
      { __typename?: "hostfully_booking_order" } & Pick<Hostfully_Booking_Order, "blob">
    >
  }

export const bookingFromKtg = (b: BookingFromKtg): Booking => {
  const order = be(b.hostfully_booking_order)
  const lead = be(b.hostfully_booking_lead)
  return {
    id: b.id,
    kind: "booking",
    meta: BookingMeta,
    startTs: b.start_ts,
    endTs: b.end_ts,
    revenueCents: stringToCents(order.blob.subTotal),
    feeCentsByName: getFees(order),
    status: lead.blob.status || "UNKNOWN",
  }
}
