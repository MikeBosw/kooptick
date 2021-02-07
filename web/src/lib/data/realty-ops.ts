import { gql } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { InitRealtiesQuery } from "../../generated/graphql"
import Client from "../../entity/client"
import Realty from "../../entity/realty"
import Booking from "../../entity/booking"
import Kooptian from "../../entity/kooptian"
import { clientFromKtg } from "./transform/client-transform"
import { bookingFromKtg } from "./transform/booking-transform"
import { realtyFromKtg } from "./transform/realty-transform"
import { useStream } from "./data-ops"

const INIT_REALTIES = gql`
  query InitRealties($username: String!) {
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
        status
        guest_first_name
        guest_last_name
        revenue_cents
        named_fees
        hostfully_booking_lead_version {
          hostfully_id
          revision
          status: blob(path: "status")
          firstName: blob(path: "firstName")
          lastName: blob(path: "lastName")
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

const STREAM_REALTIES = gql`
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
        status
        guest_first_name
        guest_last_name
        revenue_cents
        named_fees
        hostfully_booking_lead_version {
          hostfully_id
          revision
          status: blob(path: "status")
          firstName: blob(path: "firstName")
          lastName: blob(path: "lastName")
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
  return useStream<InitRealtiesQuery, KooptianRealties>(
    "all_realties",
    INIT_REALTIES,
    STREAM_REALTIES,
    (data, kooptian) => {
      const realties = (data?.realty || []).map((r) => {
        const bookings: Booking[] = r.bookings.map((b) => bookingFromKtg(b))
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
      return {
        clients,
        kooptian,
        realties: clients.flatMap((c) => c.realties.map((r) => ({ ...r, client: c.client }))),
      }
    }
  )
}
