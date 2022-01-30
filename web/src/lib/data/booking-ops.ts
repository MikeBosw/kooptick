import { gql } from "@apollo/client"
import { InitFreshBookingsQuery } from "../../generated/graphql"
import { KtgResult } from "../ktg/ktg"
import { useStream } from "./data-ops"
import { KooptianRealties, RealtyBookings } from "./realty-ops"
import { realtyFromKtg } from "./transform/realty-transform"
import { clientFromKtg } from "./transform/client-transform"
import Realty from "../../entity/realty"
import Client from "../../entity/client"
import { bookingFromKtg } from "./transform/booking-transform"
import Booking from "../../entity/booking"
import { alerter } from "../alerts/alerts"
import Kooptian from "../../entity/kooptian"
import { be } from "../nulls"

const INIT_FRESH_BOOKINGS = gql`
  query InitFreshBookings($username: String!) {
    booking(
      where: {
        realty_version: { kooptian: { username: { _eq: $username } } }
        _and: [
          {
            hostfully_booking_lead_version: {
              status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
            }
          }
        ]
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
      realty_version {
        id
        revision
        address
        name
        time_zone_id
        archived
        cleaningFeeCents
        client {
          id
          revision
          email
          first_name
          last_name
          phone_number
          management_rate
        }
      }
    }
  }
`

const STREAM_FRESH_BOOKINGS = gql`
  subscription StreamFreshBookings($username: String!) {
    booking(
      where: {
        realty_version: { kooptian: { username: { _eq: $username } } }
        _and: [
          {
            hostfully_booking_lead_version: {
              status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
            }
          }
        ]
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
      realty_version {
        id
        revision
        address
        name
        time_zone_id
        archived
        cleaningFeeCents
        client {
          id
          revision
          email
          first_name
          last_name
          phone_number
          management_rate
        }
      }
    }
  }
`

type RealtyRevision = Realty & { revision: number }

const mapToRealties = (
  data: InitFreshBookingsQuery | undefined,
  kooptian: Kooptian
): KooptianRealties => {
  const realtyById = new Map<string, RealtyRevision>()
  const realtyByRevisionById = new Map<string, Map<number, Realty>>()
  const clientById = new Map<string, Client>()
  const bookingsByRealtyId = new Map<string, Booking[]>()
  const realtyIdsByClientId = new Map<string, string[]>()
  const clientIdByRealtyId = new Map<string, string>()
  const save = (realty: RealtyRevision, client: Client, booking: Booking) => {
    const addToRealtyRevisions = (realty: RealtyRevision) => {
      const versionByRevision = realtyByRevisionById.get(realty.id) || new Map()
      versionByRevision.set(realty.revision, realty)
      realtyByRevisionById.set(realty.id, versionByRevision)
    }
    const existing = realtyById.get(realty.id)
    addToRealtyRevisions(realty) // this is for a sanity check later
    realtyById.set(
      realty.id,
      existing === undefined || realty.revision > existing.revision ? realty : existing
    )
    clientById.set(client.id, client)
    bookingsByRealtyId.set(realty.id, (bookingsByRealtyId.get(realty.id) || []).concat(booking))
    realtyIdsByClientId.set(client.id, (realtyIdsByClientId.get(client.id) || []).concat(realty.id))
    clientIdByRealtyId.set(realty.id, client.id)
  }
  const blobs = data?.booking || []
  blobs.forEach((blob) => {
    if (!blob.realty_version?.client) {
      return
    }
    const booking = bookingFromKtg(blob)
    const realty = realtyFromKtg(blob.realty_version)
    const client = clientFromKtg(blob.realty_version.client)
    save({ ...realty, revision: blob.realty_version.revision }, client, booking)
  })
  // now the sanity check, make sure for each realty that we always use the same version
  const realtyConflicts = Array.from(realtyByRevisionById.entries()).filter(([, v]) => v.size > 1)
  if (realtyConflicts.length) {
    const conflictDetails = realtyConflicts.map(([realtyId, revisions]) => {
      return {
        bookings: (bookingsByRealtyId.get(realtyId) || []).map((b) => b.id),
        realtyId,
        revisions: Array.from(revisions.keys()),
      }
    })
    alerter().tellAdmin(
      `got different realty versions from InitFreshBookings for ${kooptian.username}`,
      `${realtyConflicts.length} conflicts, details: ${JSON.stringify(conflictDetails)}`
    )
  }
  return {
    realties: Array.from(realtyById.values()).map((realty) => ({
      client: clientById.get(be(clientIdByRealtyId.get(realty.id))),
      realty,
      bookings: (bookingsByRealtyId.get(realty.id) || []).sortStable((a, b) =>
        a.id.localeCompare(b.id)
      ),
    })),
    clients: Array.from(realtyIdsByClientId.entries()).map(([clientId, realties]) => {
      const realtyBookings: RealtyBookings[] = realties
        .map((id) => realtyById.get(id))
        .filter((realty) => !!realty)
        .map((realty) => ({
          realty: be(realty),
          bookings:
            (realty &&
              (bookingsByRealtyId.get(realty.id) || []).sortStable((a, b) =>
                a.id.localeCompare(b.id)
              )) ||
            [],
        }))
        .sortStable((a, b) => a.realty.id.localeCompare(b.realty.id))
      const client = clientById.get(clientId)
      return { client, realties: realtyBookings }
    }),
    kooptian,
  }
}

export const useFreshBookingStream = (): KtgResult<KooptianRealties> => {
  return useStream<InitFreshBookingsQuery, KooptianRealties>(
    "fresh_bookings",
    INIT_FRESH_BOOKINGS,
    STREAM_FRESH_BOOKINGS,
    mapToRealties
  )
}
