import { gql, useSubscription } from "@apollo/client"
import { KtgStream } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { Hostfully_Booking_Order, StreamAllSubscription } from "../../generated/graphql"
import Client from "../../entity/client"
import Realty from "../../entity/realty"
import Booking, { SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import Kooptian from "../../entity/kooptian"
import { mustBe } from "../nulls"
import { stringToCents } from "../money/money"

const STREAM_ALL = gql`
  subscription StreamAll($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      id
      email
      first_name
      last_name
      phone_number
      realties {
        id
        address
        name
        time_zone_id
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
  }
`

export type RealtyBookings = {
  readonly realty: Realty
  readonly bookings: ReadonlyArray<Booking>
}

export type ClientRealties = {
  readonly client: Client
  readonly realties: ReadonlyArray<RealtyBookings>
}

export type KooptianClients = {
  readonly kooptian: Kooptian
  readonly clients: ReadonlyArray<ClientRealties>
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
  console.log("feeByName for " + b.blob.leadUid + ": " + JSON.stringify(feeByName), feeByName)
  return feeByName
}

export const useClientStream = (): KtgStream<KooptianClients> => {
  if (!process.browser) {
    return { loading: true, signedOut: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, signedOut: true }
  }
  const { data: info, error, loading } = useSubscription<StreamAllSubscription>(STREAM_ALL, {
    variables: { username: kooptian.username },
  })
  if (error || loading) {
    return { error, loading }
  }
  const clients = (info?.client || []).map(
    (c): ClientRealties => {
      const realties: RealtyBookings[] = c.realties.map(
        (r): RealtyBookings => {
          const bookings: Booking[] = r.bookings
            // all their bookings have date/time/status info, but not all have financial info
            .filter((b) => !!b.hostfully_booking_order)
            .map(
              (b): Booking => {
                const order = mustBe(b.hostfully_booking_order)
                const lead = mustBe(b.hostfully_booking_lead)
                return {
                  id: b.id,
                  startTs: b.start_ts,
                  endTs: b.end_ts,
                  revenueCents: stringToCents(order.blob.subTotal),
                  feeCentsByName: getFees(order),
                  status: lead.blob.status || "UNKNOWN",
                }
              }
            )
          return {
            realty: {
              ...r,
            },
            bookings: bookings,
          }
        }
      )
      return {
        client: {
          id: c.id,
          email: c.email,
          firstName: c.first_name,
          lastName: c.last_name,
          phoneNumber: c.phone_number,
        },
        realties: realties,
      }
    }
  )
  const data = {
    clients,
    kooptian,
  }
  return { data, loading: false }
}
