import { gql, useSubscription } from "@apollo/client"
import { KtgStream } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { Hostfully_Booking_Order, StreamRealtiesSubscription } from "../../generated/graphql"
import Client, { ClientMeta } from "../../entity/client"
import Realty, { RealtyMeta } from "../../entity/realty"
import Booking, { BookingMeta, SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import Kooptian from "../../entity/kooptian"
import { be } from "../nulls"
import { stringToCents } from "../money/money"
import { NOT_SIGNED_IN } from "../error/error"

let cached: KooptianRealties | undefined

const STREAM_ALL = gql`
  subscription StreamRealties($username: String!) {
    realty(where: { kooptian: { username: { _eq: $username } } }) {
      id
      address
      name
      time_zone_id
      client {
        id
        email
        first_name
        last_name
        phone_number
      }
      bookings(
        where: {
          hostfully_booking_lead: {
            _not: {
              _or: [
                { blob: { _contains: { status: "BLOCKED" } } }
                { blob: { _contains: { status: "DECLINED" } } }
                { blob: { _contains: { status: "CLOSED_HOLD" } } }
              ]
            }
          }
        }
      ) {
        id
        start_ts
        end_ts
        hostfully_booking_lead {
          blob
        }
        hostfully_booking_order {
          blob
        }
      }
    }
  }
`

export type RealtyBookings = {
  readonly realty: Realty
  readonly bookings: ReadonlyArray<Booking>
}

export type ClientRealties = {
  readonly client?: Client
  readonly realties: ReadonlyArray<RealtyBookings>
}

type ClientRealtiesMutable = {
  readonly client?: Client
  readonly realties: Array<RealtyBookings>
}

export type KooptianRealties = {
  readonly kooptian: Kooptian
  readonly clients: ReadonlyArray<ClientRealties>
  readonly realties: ReadonlyArray<RealtyBookings & { client?: Client }>
}

export const useRealtyStream = (): KtgStream<KooptianRealties> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const { data: info, error, loading } = useSubscription<StreamRealtiesSubscription>(STREAM_ALL, {
    variables: { username: kooptian.username },
  })
  if (cached && loading) {
    return { data: cached, loading: false }
  }
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { loading: true }
  }

  const realties = (info?.realty || []).map((r) => {
    const bookings: Booking[] = r.bookings
      // all their bookings have date/time/status info, but not all have financial info
      .filter((b) => !!b.hostfully_booking_order)
      .map(
        (b): Booking => {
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
      )
    const realty: RealtyBookings = { realty: { ...r, kind: "realty", meta: RealtyMeta }, bookings }
    const c = r.client
    return {
      client:
        (c && {
          id: `${c.id}`,
          email: c.email,
          firstName: c.first_name,
          lastName: c.last_name,
          phoneNumber: c.phone_number,
          kind: "client",
          meta: ClientMeta,
        }) ||
        undefined,
      realty,
    }
  })

  const clients = new Array<ClientRealtiesMutable>()
  realties.forEach((realty) => {
    const client = clients.find((c) => c.client === realty.client)
    if (!client) {
      clients.push({
        client: realty.client && { ...realty.client, kind: "client", meta: ClientMeta },
        realties: [realty.realty],
      })
    } else {
      client.realties.push(realty.realty)
    }
  })

  const data = {
    clients,
    kooptian,
    realties: clients.flatMap((c) => c.realties.map((r) => ({ ...r, client: c.client }))),
  }

  cached = data

  return { data, loading: false }
}

const getFees = (b: Pick<Hostfully_Booking_Order, "blob">): ReadonlyMap<string, number> => {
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
