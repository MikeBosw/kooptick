import { gql, useSubscription } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { StreamRealtiesSubscription } from "../../generated/graphql"
import Client from "../../entity/client"
import Realty from "../../entity/realty"
import Booking from "../../entity/booking"
import Kooptian from "../../entity/kooptian"
import { NOT_SIGNED_IN } from "../error/error"
import { clientFromKtg } from "./transform/client-transform"
import { bookingFromKtg } from "./transform/booking-transform"
import { realtyFromKtg } from "./transform/realty-transform"

let cached: KooptianRealties | undefined

const STREAM_ALL = gql`
  subscription StreamRealties($username: String!) {
    realty(where: { kooptian: { username: { _eq: $username } } }) {
      id
      address
      name
      time_zone_id
      archived
      cleaningFeeCents
      client_version {
        id
        revision
        email
        first_name
        last_name
        phone_number
        management_rate
      }
      bookings(
        where: {
          hostfully_booking_lead_version: {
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
        hostfully_booking_lead_version {
          hostfully_id
          revision
          blob
        }
        hostfully_booking_order_version {
          hostfully_lead_id
          revision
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

/**
 * @param iUnderstandThisIs a reminder that invoices normally need to rely on *versioned* realty
 * data rather than the latest realty data
 */
export const useRealtyStream = (
  iUnderstandThisIs: "NOT_FOR_INVOICES" | "AN_EXCEPTION_TO_THE_INVOICES_RULE"
): KtgResult<KooptianRealties> => {
  if (iUnderstandThisIs === "NOT_FOR_INVOICES") {
    if (process.browser && window.location.pathname.indexOf("invoice") >= 0) {
      console.warn("using realty stream on an invoice page;", iUnderstandThisIs)
    }
  }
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
      .filter((b) => !!b.hostfully_booking_order_version)
      .map((b) => bookingFromKtg(b, r))
    const realty: RealtyBookings = { realty: realtyFromKtg(r), bookings }
    const c = r.client_version
    return {
      client: (c && clientFromKtg(c)) || undefined,
      realty,
    }
  })

  const clients = new Array<ClientRealtiesMutable>()
  realties.forEach((realty) => {
    const client = clients.find((c) => c.client === realty.client)
    if (!client) {
      clients.push({
        client: realty.client,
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
