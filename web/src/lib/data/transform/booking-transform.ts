import {
  Booking as BookingKtg,
  HostfullyBookingLead,
  HostfullyBookingOrder,
  Maybe,
} from "../../../generated/graphql"
import { stringToCents } from "../../money/money"
import Booking, { BookingMeta, REQUIRED_FEES, SYNTHETIC_MYSTERY_FEE } from "../../../entity/booking"
import { be } from "../../nulls"
import { tsToDateStr } from "../../time/time"
import { EntityMeta } from "../../../entity/entity"

export const getFees = (b: Pick<HostfullyBookingOrder, "blob">): ReadonlyMap<string, number> => {
  const topLevelFeesOptional = [
    "taxAmount",
    "channelCommission",
    "cleaningFeeAmount",
    "extraGuestFeeAmount",
    "cleaningFeeTaxAmount",
    "securityDepositAmount",
  ]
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
  b.blob.orderFees.forEach(({ name, amount }: { name: string; amount: string }) => {
    feesByName.set(name, [...(feesByName.get(name) || []), Math.abs(stringToCents(amount))])
  })
  REQUIRED_FEES.forEach((name) => {
    if (!feesByName.has(name)) {
      feesByName.set(name, [0])
    }
  })
  const feeByName = new Map<string, number>(
    Array.from(feesByName.entries())
      .map(([name, fees]): readonly [string, number][] => {
        return fees.length === 1
          ? [[name, fees[0]]]
          : fees.map((fee, index) => [`${name} ${index + 1}`, fee])
      })
      .reduce((a, b) => a.concat(b))
  )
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
    meta: BookingMeta.create(),
    startTs,
    endTs,
    range: { startTs, endTs },
    revenueCents: stringToCents(order.blob.total),
    feeCentsByName: getFees(order),
    status: lead.blob.status || "UNKNOWN",
    name: `Booking from ${tsToDateStr(startTs)} to ${tsToDateStr(endTs)}`,
    guest: `${lead.blob.firstName || ""} ${lead.blob.lastName || ""}`.trim(),
    blob: { order: b.hostfully_booking_order?.blob, lead: b.hostfully_booking_lead?.blob },
  }
}
