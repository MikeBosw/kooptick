import { gql, useMutation } from "@apollo/client"
import Kooptian from "../../entity/kooptian"
import Client from "../../entity/client"
import { KtgResult, LazyResult } from "../ktg/ktg"
import {
  InitClientsQuery,
  UpdateClientFieldsMutation,
  UpdateClientFieldsMutationVariables,
} from "../../generated/graphql"
import { clientFromKtg } from "./transform/client-transform"
import { useStream, useStreamLazy } from "./data-ops"
import BookingValuation from "../../entity/booking-valuation"
import { bookingValuationFromKtg } from "./transform/booking-valuation-transform"
import { be } from "../nulls"

export const CLIENT_FIELDS_FRAGMENT = gql`
  fragment ClientParts on client {
    email
    first_name
    id
    last_name
    phone_number
    prefs
    management_rate
    disabled_by_vendor
    ignored
  }
  fragment ClientRevisionParts on client_revision {
    email
    first_name
    id
    revision
    last_name
    phone_number
    prefs
    management_rate
    disabled_by_vendor
    ignored
  }
`

export type KooptianClients = {
  readonly kooptian: Kooptian
  readonly clients: ReadonlyArray<Client>
  readonly bookingValuationByClientId: ReadonlyMap<string, BookingValuation>
}

const INIT_CLIENTS = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  query InitClients($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      ...ClientParts
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation_version {
        id
        revision
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

const STREAM_CLIENTS = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  subscription StreamClients($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      ...ClientParts
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation_version {
        id
        revision
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

const INIT_CLIENT = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  query InitClient($username: String!, $id: uuid!) {
    client(where: { kooptian: { username: { _eq: $username } }, id: { _eq: $id } }) {
      ...ClientParts
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation_version {
        id
        revision
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

const STREAM_CLIENT = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  subscription StreamClient($username: String!, $id: uuid!) {
    client(where: { kooptian: { username: { _eq: $username } }, id: { _eq: $id } }) {
      ...ClientParts
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation_version {
        id
        revision
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

const UPDATE_CLIENT_FIELDS = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  mutation UpdateClientFields($id: uuid!, $ignored: Boolean) {
    update_client_by_pk(pk_columns: { id: $id }, _set: { ignored: $ignored }) {
      ...ClientParts
      client_revisions_aggregate(where: { id: { _eq: $id } }) {
        aggregate {
          max {
            revision
          }
        }
      }
    }
  }
`

const mapToClients = (data: InitClientsQuery, kooptian: Kooptian) => {
  const clients = data.client.filter((c) => c.realties_aggregate?.aggregate?.count || 0)
  return {
    clients: clients
      .map((c) => clientFromKtg({ ...c, revision: undefined }))
      .sortStable((a, b) => {
        return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
      }),
    kooptian,
    bookingValuationByClientId: new Map(
      clients
        .filter((c) => !!c.booking_valuation_version)
        .map((c) => [c.id, bookingValuationFromKtg(be(c.booking_valuation_version), "validate")])
    ),
  }
}

export const useUpdateClientFields = (): ((
  old: Client,
  variables: { ignored: boolean }
) => Promise<Client>) => {
  const [update] = useMutation<UpdateClientFieldsMutation, UpdateClientFieldsMutationVariables>(
    UPDATE_CLIENT_FIELDS
  )
  return async (old, variables) => {
    const { data, errors } = await update({ variables: { id: old.id, ...variables } })
    if (!data || !data.update_client_by_pk) {
      throw new Error(`error updating client: ${errors}`)
    }
    const revision = be(
      data.update_client_by_pk.client_revisions_aggregate.aggregate?.max?.revision,
      `revision not found for client id ${data.update_client_by_pk.id}`
    )
    return clientFromKtg({
      ...data.update_client_by_pk,
      revision,
    })
  }
}

export const useClientStream = (
  disabled: "include_disabled" | "exclude_disabled",
  ignored: "include_ignored" | "exclude_ignored"
): KtgResult<KooptianClients> => {
  return useStream<InitClientsQuery, KooptianClients>(
    "clients",
    INIT_CLIENTS,
    STREAM_CLIENTS,
    {
      reify: (data: InitClientsQuery, who: Kooptian) => {
        const { clients, kooptian, bookingValuationByClientId } = mapToClients(data, who)
        const disabledClients = clients.filter((c) => c.disabledByVendor)
        if (disabled === "exclude_disabled" || ignored === "exclude_ignored") {
          const filtered = new Map(Array.from(bookingValuationByClientId.entries()))
          disabledClients.forEach((c) => filtered.delete(c.id))
          return {
            clients: clients.filter(
              (c) =>
                (disabled === "include_disabled" || !c.disabledByVendor) &&
                (ignored === "include_ignored" || !c.ignored)
            ),
            kooptian,
            bookingValuationByClientId: filtered,
          }
        }
        return { clients, kooptian, bookingValuationByClientId }
      },
    },
    undefined
  )
}

export const useClientStreamOf = (id?: string): KtgResult<KooptianClients> => {
  if (!id) {
    return { loading: true }
  }
  return useStream<InitClientsQuery, KooptianClients, { id: string }>(
    `client_${id}`,
    INIT_CLIENT,
    STREAM_CLIENT,
    { reify: mapToClients },
    { id }
  )
}

export const useClientStreamOfLazy = (id: string): LazyResult<KooptianClients> => {
  return useStreamLazy<InitClientsQuery, KooptianClients, { id: string }>(
    `lazy__client_${id}`,
    INIT_CLIENT,
    STREAM_CLIENT,
    { reify: mapToClients },
    { id }
  )
}
