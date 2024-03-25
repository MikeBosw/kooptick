import { gql } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import {
  InitRealtiesOfClientQuery,
  InitRealtiesOfClientQueryVariables,
  InitRealtiesOnlyQuery,
  InitRealtiesQuery,
  InitRealtyClientCheckQuery,
  InitRealtyCountQuery,
  RealtyBoolExp,
} from "../../generated/graphql"
import Client from "../../entity/client"
import Realty, { RealtyLite } from "../../entity/realty"
import Booking from "../../entity/booking"
import Kooptian from "../../entity/kooptian"
import { clientFromKtg } from "./transform/client-transform"
import { bookingFromKtg } from "./transform/booking-transform"
import { realtyFromKtg } from "./transform/realty-transform"
import { useOneQuery, useStream } from "./data-ops"
import { Env } from "../env/env"
import { CLIENT_FIELDS_FRAGMENT } from "./client-ops"

export const REALTY_FIELDS_FRAGMENT = gql`
  fragment RealtyParts on realty {
    id
    address
    name
    time_zone_id
    archived
    cleaningFeeCents
  }
  fragment RealtyPartsVersioned on realty_revision {
    id
    revision
    address
    name
    time_zone_id
    archived
    cleaningFeeCents
  }
`

const INIT_REALTIES_ONLY = gql`
  ${REALTY_FIELDS_FRAGMENT}
  query InitRealtiesOnly($username: String!, $where: realty_bool_exp = {}) {
    realty(where: { _and: [{ kooptian: { username: { _eq: $username } } }, $where] }) {
      ...RealtyParts
      client_id
    }
  }
`

const INIT_REALTIES = gql`
  ${REALTY_FIELDS_FRAGMENT}
  ${CLIENT_FIELDS_FRAGMENT}
  query InitRealties($username: String!, $where: realty_bool_exp = {}) {
    realty(where: { _and: [{ kooptian: { username: { _eq: $username } } }, $where] }) {
      ...RealtyParts
      client_version {
        ...ClientRevisionParts
      }
      bookings(
        where: {
          hostfully_booking_lead_version: {
            status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
          }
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
      }
    }
  }
`

const STREAM_REALTIES = gql`
  ${REALTY_FIELDS_FRAGMENT}
  ${CLIENT_FIELDS_FRAGMENT}
  subscription StreamRealties($username: String!, $where: realty_bool_exp = {}) {
    realty(where: { _and: [{ kooptian: { username: { _eq: $username } } }, $where] }) {
      ...RealtyParts
      client_version {
        ...ClientRevisionParts
      }
      bookings(
        where: {
          hostfully_booking_lead_version: {
            status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
          }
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
      }
    }
  }
`

const INIT_REALTY_CLIENT_CHECK = gql`
  query InitRealtyClientCheck($username: String!) {
    realty(where: { archived: { _eq: false }, kooptian: { username: { _eq: $username } } }) {
      client_id
    }
  }
`
const STREAM_REALTY_CLIENT_CHECK = gql`
  subscription StreamRealtyClientCheck($username: String!) {
    realty(where: { archived: { _eq: false }, kooptian: { username: { _eq: $username } } }) {
      client_id
    }
  }
`

const INIT_REALTIES_OF_CLIENT = gql`
  ${REALTY_FIELDS_FRAGMENT}
  ${CLIENT_FIELDS_FRAGMENT}
  query InitRealtiesOfClient($username: String!, $clientId: uuid!, $where: realty_bool_exp = {}) {
    realty(
      where: {
        _and: [
          { kooptian: { username: { _eq: $username } }, client_version: { id: { _eq: $clientId } } }
          $where
        ]
      }
    ) {
      ...RealtyParts
      client_version {
        ...ClientRevisionParts
      }
      bookings(
        where: {
          realty_version: { client_id: { _eq: $clientId } }
          hostfully_booking_lead_version: {
            status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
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
        platform
        named_fees_blob {
          blob
        }
        hostfully_booking_lead_version {
          hostfully_id
          revision
          status
          guest_first_name
          guest_last_name
          guest_email
          notes
        }
        hostfully_booking_order_version {
          hostfully_lead_id
          revision
        }
      }
    }
  }
`

const STREAM_REALTIES_OF_CLIENT = gql`
  ${REALTY_FIELDS_FRAGMENT}
  ${CLIENT_FIELDS_FRAGMENT}
  subscription StreamRealtiesOfClient(
    $username: String!
    $clientId: uuid!
    $where: realty_bool_exp = {}
  ) {
    realty(
      where: {
        _and: [
          { kooptian: { username: { _eq: $username } }, client_version: { id: { _eq: $clientId } } }
          $where
        ]
      }
    ) {
      ...RealtyParts
      client_version {
        ...ClientRevisionParts
      }
      bookings(
        where: {
          realty_version: { client_id: { _eq: $clientId } }
          hostfully_booking_lead_version: {
            status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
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
        platform
        named_fees_blob {
          blob
        }
        hostfully_booking_lead_version {
          hostfully_id
          revision
          status
          guest_first_name
          guest_last_name
          guest_email
          notes
        }
        hostfully_booking_order_version {
          hostfully_lead_id
          revision
        }
      }
    }
  }
`

const INIT_REALTY_COUNT = gql`
  query InitRealtyCount($username: String!, $where: realty_bool_exp = {}) {
    realty_aggregate(where: { _and: [$where, { kooptian: { username: { _eq: $username } } }] }) {
      aggregate {
        count
      }
    }
  }
`

const STREAM_REALTY_COUNT = gql`
  subscription StreamRealtyCount($username: String!, $where: realty_bool_exp = {}) {
    realty_aggregate(where: { _and: [$where, { kooptian: { username: { _eq: $username } } }] }) {
      aggregate {
        count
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

const mapToRealtiesLite = (data: InitRealtiesOnlyQuery): readonly RealtyLite[] => {
  return (data?.realty || []).map((r) => ({ ...realtyFromKtg(r), clientId: r.client_id }))
}

const mapToRealties = (
  data: InitRealtiesQuery | undefined,
  kooptian: Kooptian
): KooptianRealties => {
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

/**
 * @param iUnderstandThisIs a reminder that invoices normally need to rely on *versioned* realty
 * data rather than the latest realty data
 */
export const useRealtyStreamOfClient = (
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  iUnderstandThisIs:
    | "FOR_SELECTING_NEW_BOOKINGS"
    | "FOR_SELECTING_NEW_ACTIVITIES"
    | "NOT_FOR_INVOICING"
): ((client?: Client) => KtgResult<KooptianRealties>) => {
  return (client) => {
    if (!client) {
      return { loading: true }
    }
    return useStream<
      InitRealtiesOfClientQuery,
      KooptianRealties,
      InitRealtiesOfClientQueryVariables
    >(
      `realties_of_client_${client.id}`,
      INIT_REALTIES_OF_CLIENT,
      STREAM_REALTIES_OF_CLIENT,
      { reify: mapToRealties },
      {
        clientId: client.id,
        where:
          iUnderstandThisIs === "NOT_FOR_INVOICING"
            ? {}
            : {
              disabled_by_vendor: { _eq: false },
              archived: { _eq: false },
            },
      }
    )
  }
}

export type RealtyClientCheck = { readonly realties: InitRealtyClientCheckQuery["realty"] }

export const useRealtyClientCheckStream = (): KtgResult<RealtyClientCheck> => {
  return useStream<InitRealtyClientCheckQuery, RealtyClientCheck>(
    "realty_client_check",
    INIT_REALTY_CLIENT_CHECK,
    STREAM_REALTY_CLIENT_CHECK,
    {
      reify: (data) => ({
        realties: data.realty,
      }),
    },
    undefined
  )
}

/**
 * @param iUnderstandThisIs a reminder that invoices normally need to rely on *versioned* realty
 * data rather than the latest realty data
 * @param where an optional filter
 */
export const useRealtyStream = (
  iUnderstandThisIs: "NOT_FOR_INVOICES" | "AN_EXCEPTION_TO_THE_INVOICES_RULE",
  where: RealtyBoolExp = {}
): KtgResult<KooptianRealties> => {
  if (iUnderstandThisIs === "NOT_FOR_INVOICES") {
    if (Env.browser && window.location.pathname.indexOf("invoice") >= 0) {
      console.warn("using realty stream on an invoice page;", iUnderstandThisIs)
    }
  }
  return useStream<InitRealtiesQuery, KooptianRealties, { where: RealtyBoolExp }>(
    "all_realties",
    INIT_REALTIES,
    STREAM_REALTIES,
    { reify: mapToRealties },
    { where }
  )
}

/**
 * @param iUnderstandThisIs a reminder that invoices normally need to rely on *versioned* realty
 * data rather than the latest realty data
 * @param where an optional filter
 */
export const useRealtyLiteQuery = (
  iUnderstandThisIs: "NOT_FOR_INVOICES" | "AN_EXCEPTION_TO_THE_INVOICES_RULE",
  where: RealtyBoolExp = {}
): KtgResult<readonly RealtyLite[]> => {
  if (iUnderstandThisIs === "NOT_FOR_INVOICES") {
    if (Env.browser && window.location.pathname.indexOf("invoice") >= 0) {
      console.warn("using realty stream on an invoice page;", iUnderstandThisIs)
    }
  }
  return useOneQuery<InitRealtiesQuery, readonly RealtyLite[], { where: RealtyBoolExp }>(
    "all_realties_lite",
    INIT_REALTIES_ONLY,
    { reify: mapToRealtiesLite },
    { where }
  )
}

export const useRealtyCount = (
  where: RealtyBoolExp = {
    disabled_by_vendor: { _eq: false },
    archived: { _eq: false },
    client_id: { _is_null: false },
    client_version: { disabled_by_vendor: { _eq: false } },
  }
): KtgResult<number> => {
  return useStream<InitRealtyCountQuery, number, { where: RealtyBoolExp }>(
    "count_realties",
    INIT_REALTY_COUNT,
    STREAM_REALTY_COUNT,
    {
      reify: (data) => {
        return data.realty_aggregate.aggregate?.count || -1
      },
    },
    { where }
  )
}
