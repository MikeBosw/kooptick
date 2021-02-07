import {
  Booking as BookingKtg,
  HostfullyBookingLeadRevision,
  HostfullyBookingOrder,
  HostfullyBookingOrderRevision,
} from "../../../generated/graphql"
import { stringToCents } from "../../money/money"
import Booking, { BookingMeta, REQUIRED_FEES, SYNTHETIC_MYSTERY_FEE } from "../../../entity/booking"
import { tsToDateStr } from "../../time/time"
import { Maybe } from "@graphql-tools/utils"

const getFees = (b: BookingFromKtg): ReadonlyMap<string, number> => {
  const feesByName: Map<string, Array<number>> = new Map<string, Array<number>>()
  const namedFees = b.named_fees as readonly { name: string; cents: number }[]
  namedFees.forEach(({ name, cents }) => {
    feesByName.set(name, [...(feesByName.get(name) || []), Math.abs(cents)])
  })
  REQUIRED_FEES.forEach((name) => {
    if (!feesByName.has(name)) {
      feesByName.set(name, [0])
    }
  })
  return new Map<string, number>(
    Array.from(feesByName.entries())
      .map(([name, fees]): readonly [string, number][] => {
        return fees.length === 1
          ? [[name, fees[0]]]
          : fees.map((fee, index) => [`${name} ${index + 1}`, fee])
      })
      .reduce((a, b) => a.concat(b))
  )
}

const getFeesDeprecated = (b: Pick<HostfullyBookingOrder, "blob">): ReadonlyMap<string, number> => {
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

type BookingFromKtg = Pick<
  BookingKtg,
  | "id"
  | "start_ts"
  | "end_ts"
  | "revenue_cents"
  | "guest_first_name"
  | "guest_last_name"
  | "status"
  | "named_fees"
> & {
  hostfully_booking_lead_version?: Maybe<{
    status: HostfullyBookingLeadRevision["blob"]
    firstName: HostfullyBookingLeadRevision["blob"]
    lastName: HostfullyBookingLeadRevision["blob"]
  }>
  hostfully_booking_order_version?: Maybe<Pick<HostfullyBookingOrderRevision, "blob">>
  revision_ts?: number
}

const feesDiffer = (a: ReadonlyMap<string, number>, b: ReadonlyMap<string, number>): boolean => {
  const diffAB = Array.from(a.keys()).find((k) => a.get(k) !== b.get(k))
  const diffBA = Array.from(b.keys()).find((k) => a.get(k) !== b.get(k))
  return !!(diffAB || diffBA)
}

const HOSTFULLY_BLOBLESSNESS_CUTOFF = new Date("2021-02-05T21:00:00.000000+00:00").getTime()

const getBookingTimestamp = (b: { revision_ts?: number }): number => {
  try {
    return (b.revision_ts && new Date(b.revision_ts).getTime()) || new Date().getTime()
  } catch (e) {
    console.error(e)
    return new Date().getTime()
  }
}

export const bookingFromKtg = (b: BookingFromKtg): Booking => {
  const bookingLastUpdatedTs = getBookingTimestamp(b)
  const useOldAccountingFormula = bookingLastUpdatedTs <= HOSTFULLY_BLOBLESSNESS_CUTOFF
  const order = b.hostfully_booking_order_version
  if (!useOldAccountingFormula && !b.hostfully_booking_lead_version) {
    console.error("no booking lead:", { booking: b })
  }
  let revenueCents: number
  let feeCentsByName: ReadonlyMap<string, number>
  let hasFinancials: boolean
  if (useOldAccountingFormula) {
    revenueCents = stringToCents(order?.blob.total || "0")
    feeCentsByName = (order && getFeesDeprecated(order)) || new Map()
    hasFinancials = b.revenue_cents !== null
  } else {
    if (b.revenue_cents !== null && order && feesDiffer(getFees(b), getFeesDeprecated(order))) {
      console.error("old and new fee calculations differ:", {
        booking: b,
        newFees: getFees(b),
        oldFees: order ? getFeesDeprecated(order) : new Map(),
      })
    }
    revenueCents = b.revenue_cents || 0
    feeCentsByName = getFees(b)
    hasFinancials = !!b.hostfully_booking_order_version
  }
  const startTs = new Date(b.start_ts).getTime()
  const endTs = new Date(b.end_ts).getTime()
  return {
    id: b.id,
    kind: "booking",
    meta: BookingMeta.create(),
    startTs,
    endTs,
    range: { startTs, endTs },
    guestPaymentCentsImaginary: revenueCents,
    feeCentsByName,
    status: b.status || "UNKNOWN",
    name: `Booking from ${tsToDateStr(startTs)} to ${tsToDateStr(endTs)}`,
    guest: `${b.guest_first_name || ""} ${b.guest_last_name || ""}`.trim(),
    // all Hostfully's bookings have date/time/status info, but not all have financial info
    hasFinancials,
    blob: {
      b,
    },
  }
}
