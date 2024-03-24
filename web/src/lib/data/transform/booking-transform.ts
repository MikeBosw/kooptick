import {
  Booking as BookingKtg,
  InitFreshBookingsQuery,
  Maybe,
  RawJson,
} from "../../../generated/graphql"
import Booking, { BookingMeta, REQUIRED_FEES } from "../../../entity/booking"
import { tsToDateStr } from "../../time/time"

const getFees = (b: BookingFromKtg, abs: "abs" | "signed"): ReadonlyMap<string, number> => {
  const feesByName: Map<string, Array<number>> = new Map<string, Array<number>>()
  const namedFees = (b.named_fees_blob?.blob || []) as readonly { name: string; cents: number }[]
  namedFees.forEach(({ name, cents }) => {
    feesByName.set(name, [...(feesByName.get(name) || []), abs === "abs" ? Math.abs(cents) : cents])
  })
  REQUIRED_FEES.forEach((name) => {
    if (!feesByName.has(name)) {
      feesByName.set(name, [0])
    }
  })
  if (feesByName.size === 0) {
    return new Map()
  }
  return new Map(
    Array.from(feesByName.entries())
      .map(([name, fees]): readonly [string, number][] => {
        return fees.length === 1
          ? [[name, fees[0]]]
          : fees.map((fee, index) => [`${name} ${index + 1}`, fee])
      })
      .reduce((a, b) => a.concat(b))
  )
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
  | "platform"
> & {
  revision?: number
  revision_ts?: number
  named_fees_blob?: Maybe<Pick<RawJson, "blob">>
  hostfully_booking_lead_version?:
    | Pick<
        NonNullable<InitFreshBookingsQuery["booking"][0]["hostfully_booking_lead_version"]>,
        "guest_email" | "notes"
      >
    | null
    | undefined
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
  const tooOld = bookingLastUpdatedTs <= HOSTFULLY_BLOBLESSNESS_CUTOFF
  let revenueCents: number
  let feeCentsByNameSigned: ReadonlyMap<string, number>
  let feeCentsByNameAbs: ReadonlyMap<string, number>
  let hasFinancials: boolean
  if (tooOld) {
    revenueCents = 0
    feeCentsByNameSigned = new Map()
    feeCentsByNameAbs = new Map()
    hasFinancials = b.revenue_cents !== null
  } else {
    revenueCents = b.revenue_cents || 0
    feeCentsByNameSigned = getFees(b, "signed")
    feeCentsByNameAbs = new Map(
      Array.from(feeCentsByNameSigned.entries()).map(([name, cents]) => [name, Math.abs(cents)])
    )
    hasFinancials = !!b.revenue_cents
  }
  const startTs = new Date(b.start_ts).getTime()
  const endTs = new Date(b.end_ts).getTime()
  const guestEmailRaw = (b.hostfully_booking_lead_version?.guest_email || "").trim()
  const guestEmail = (guestEmailRaw === "HIDDEN" ? undefined : guestEmailRaw) || null
  const guestFirstName = b.guest_first_name === "HIDDEN" ? undefined : b.guest_first_name
  const guestLastName = b.guest_last_name === "HIDDEN" ? undefined : b.guest_last_name
  const notes = b.hostfully_booking_lead_version?.notes?.trim() || undefined
  return {
    id: b.id,
    kind: "booking",
    meta: BookingMeta.create(),
    startTs,
    endTs,
    range: { startTs, endTs },
    guestPaymentCentsImaginary: revenueCents,
    feeCentsByNameSigned,
    feeCentsByNameAbs,
    status: b.status || "UNKNOWN",
    name: `Booking from ${tsToDateStr(startTs)} to ${tsToDateStr(endTs)}`,
    guest: `${guestFirstName || ""} ${guestLastName || ""}`.trim(),
    notes,
    guestEmail,
    // all Hostfully's bookings have date/time/status info, but not all have financial info
    hasFinancials,
    blob: {
      b,
    },
    revision: b.revision,
    platform: b.platform || "",
  }
}
