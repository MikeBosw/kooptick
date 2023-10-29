import { gql } from "@apollo/client"
import {
  BookingBoolExp,
  InitFreshBookingsQuery,
  InitFreshBookingsQueryVariables,
} from "../../generated/graphql"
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
import BookingComposite, {
  BookingCompositeMeta,
  toBookingComposite,
} from "../../entity/booking-composite"
import { useKooptianPrefs } from "./kooptian-ops"
import BookingValuation from "../../entity/booking-valuation"
import { KooptianPrefs } from "../../entity/kooptian-prefs"
import { EntityMeta } from "../../entity/entity"
import { Moment } from "moment"
import { createComputationContext } from "../invoice/booking-computation"
import { useDefaultBookingValuationStream } from "./booking-valuation-ops"

const INIT_FRESH_BOOKINGS = gql`
  query InitFreshBookings($username: String!, $where: booking_bool_exp = {}) {
    booking(
      where: {
        realty_version: { kooptian: { username: { _eq: $username } } }
        _and: [{ status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] } }, $where]
      }
    ) {
      id
      start_ts
      end_ts
      status
      guest_first_name
      guest_last_name
      hostfully_booking_lead_version {
        hostfully_id
        revision
        guest_email
        notes
      }
      revenue_cents
      platform
      named_fees_blob {
        blob
      }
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
  subscription StreamFreshBookings($username: String!, $where: booking_bool_exp = {}) {
    booking(
      where: {
        realty_version: { kooptian: { username: { _eq: $username } } }
        _and: [
          {
            hostfully_booking_lead_version: {
              status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
            }
          }
          $where
        ]
      }
    ) {
      id
      start_ts
      end_ts
      status
      guest_first_name
      guest_last_name
      hostfully_booking_lead_version {
        hostfully_id
        revision
        guest_email
        notes
      }
      revenue_cents
      platform
      named_fees_blob {
        blob
      }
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

const mapFreshBookingsToRealties = (
  data: InitFreshBookingsQuery | undefined,
  kooptian: Kooptian
): KooptianRealties => {
  if (data) {
    console.log("running mapFreshBookingsToRealties on", data.booking.length, "bookings")
  }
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
    alerter().alertAdmin(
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

export const useFreshBookingStream = (params?: {
  where: BookingBoolExp
}): KtgResult<KooptianRealties> => {
  return useStream<InitFreshBookingsQuery, KooptianRealties, InitFreshBookingsQueryVariables>(
    "fresh_bookings",
    INIT_FRESH_BOOKINGS,
    STREAM_FRESH_BOOKINGS,
    { reify: mapFreshBookingsToRealties },
    { where: params?.where || {} }
  )
}

type ClientRealtyBooking = { client: Client; realty: Realty; booking: Booking }
type ClientRealtyBookings = RealtyBookings & { client: Client }

const getBookingTransform =
  (
    valuation: BookingValuation,
    prefs: KooptianPrefs,
    meta: EntityMeta<BookingComposite>
  ): ((crb: ClientRealtyBooking) => BookingComposite) =>
    ({ client, realty, booking }) => {
      return toBookingComposite(
        {
          booking,
          valuation,
          realty,
          context: createComputationContext(
            client,
            realty,
            prefs,
            booking,
            valuation.netIncome.codeVersion || 0
          ),
        },
        meta
      )
    }

const getBookingsInRange = (
  data: KooptianRealties,
  start: Moment | undefined | null,
  end: Moment | undefined | null,
  client: Client | undefined,
  toComposite: (crb: ClientRealtyBooking) => BookingComposite
): ReadonlyMap<Client, readonly BookingComposite[]> => {
  if (!start || !end) {
    return new Map()
  }
  const nClientRealtyBookings: ClientRealtyBookings[] = data.realties
    .filter((r) => !!r.client)
    .filter((r) => r.client?.id === client?.id || client === undefined)
    .filter((r) => !r.realty.archived)
    .map(({ realty, client, bookings }) => ({
      realty,
      client: be(client),
      bookings: bookings.filter(
        (booking) => booking.startTs >= start.unix() * 1000 && booking.startTs <= end.unix() * 1000
      ),
    }))
    .filter(({ bookings }) => !!bookings.length)
  const result = new Map<Client, readonly BookingComposite[]>()
  nClientRealtyBookings
    .filter(({ bookings }) => bookings.length)
    .forEach(({ client, bookings, realty }) => {
      const bookingsInResult = result.get(client) || []
      const bookingsToAppend = bookings.map((booking) => toComposite({ client, realty, booking }))
      result.set(client, bookingsInResult.concat(bookingsToAppend))
    })
  console.log(
    `${Array.from(result.values())
      .map((r) => r.length)
      .reduce((l1, l2) => l1 + l2, 0)}/${Array.from(data.realties.values())
      .map((r) => r.bookings.length)
      .reduce((a, b) => a + b, 0)} bookings in range`
  )
  return result
}

/**
 * Returns all bookings in the given date range if both start and end are specified. Otherwise returns an empty map. The
 * client parameter is optional. If specified, returns only bookings for the given client.
 */
export const useFreshBookingsInRange = (
  start: Moment | undefined | null,
  end: Moment | undefined | null,
  client?: Client
): KtgResult<ReadonlyMap<Client, readonly BookingComposite[]>> => {
  const whereDates: BookingBoolExp =
    (start &&
      end && {
      start_ts: {
        _gte: start.clone().startOf("day").toISOString(true),
        _lte: end.clone().endOf("day").toISOString(true),
      },
    }) ||
    {}
  const whereClient: BookingBoolExp =
    (client && { realty_version: { client_id: { _eq: client.id } } }) || {}
  const realties = useFreshBookingStream({ where: { ...whereClient, ...whereDates } })
  const { data: valuation } = useDefaultBookingValuationStream()
  const prefs = useKooptianPrefs()
  const loading = realties.loading || !valuation || prefs.loading
  if (loading) {
    return { loading }
  }
  const error = realties.error || !valuation || prefs.error
  if (error) {
    return { loading, error }
  }
  const transformer = getBookingTransform(valuation, prefs.data, BookingCompositeMeta.create())
  const data = getBookingsInRange(realties.data, start, end, client, transformer)
  return { loading, data }
}
