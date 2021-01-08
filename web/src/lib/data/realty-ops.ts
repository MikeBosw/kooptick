import { gql, useMutation, useSubscription } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import {
  StreamRealtiesSubscription,
  UpsertRealtyClientsMutation,
  UpsertRealtyClientsMutationVariables,
} from "../../generated/graphql"
import Client from "../../entity/client"
import Realty from "../../entity/realty"
import Booking from "../../entity/booking"
import Kooptian from "../../entity/kooptian"
import { NOT_SIGNED_IN } from "../error/error"
import { clientFromKtg } from "./transform/client-transform"
import { bookingFromKtg } from "./transform/booking-transform"
import { realtyFromKtg } from "./transform/realty-transform"
import RealtyComposite from "../../entity/realty-composite"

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
      customCleaningFeeCents
      client {
        id
        email
        first_name
        last_name
        phone_number
        management_rate
        hostfully_client {
          blob
        }
      }
      clientByCustomClientId {
        id
        email
        first_name
        last_name
        phone_number
        management_rate
        hostfully_client {
          blob
        }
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

// we have to do an insert-else-update because Hasura doesn't support multi-object updates yet.
const UPSERT_REALTY_CLIENTS = gql`
  mutation UpsertRealtyClients($objects: [realty_insert_input!]!) {
    insert_realty(
      objects: $objects
      on_conflict: {
        constraint: realty_pkey
        update_columns: [custom_client_id, customCleaningFeeCents, archived]
      }
    ) {
      returning {
        id
        address
        name
        time_zone_id
        archived
        cleaningFeeCents
        customCleaningFeeCents
        client {
          id
          email
          first_name
          last_name
          phone_number
          management_rate
          hostfully_client {
            blob
          }
        }
        clientByCustomClientId {
          id
          email
          first_name
          last_name
          phone_number
          management_rate
          hostfully_client {
            blob
          }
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

export const useRealtyStream = (): KtgResult<KooptianRealties> => {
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
      .map(bookingFromKtg)
    const realty: RealtyBookings = { realty: realtyFromKtg(r), bookings }
    const c = r.clientByCustomClientId || r.client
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

export const useUpsertRealtyClients = (): ((
  kooptian: Kooptian,
  value: readonly RealtyComposite[]
) => Promise<void>) => {
  const [doUpdate] = useMutation<UpsertRealtyClientsMutation, UpsertRealtyClientsMutationVariables>(
    UPSERT_REALTY_CLIENTS
  )
  return async (kooptian, value) => {
    console.log("will now update realty clients:", value)
    await doUpdate({
      variables: {
        objects: value.map((r) => ({
          id: r.id,
          custom_client_id: r.client?.id,
          archived: r.archived,
          // none of the attributes below actually get used; it's an artifact of having to use
          // upserts to do updates that we have to include all fields required by an insert.
          name: r.name,
          address: r.address,
          time_zone_id: "dummy_value",
          kooptian_id: kooptian.id,
          customCleaningFeeCents: r.customCleaningFeeCents,
        })),
      },
    })
  }
}
