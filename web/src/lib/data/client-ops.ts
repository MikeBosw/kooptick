import { gql, useMutation } from "@apollo/client"
import Kooptian from "../../entity/kooptian"
import Client from "../../entity/client"
import { KtgResult } from "../ktg/ktg"
import {
  InitClientsQuery,
  UpdateClientMutation,
  Client as ClientFromKtg,
  UpdatePrefsMutation,
  UpdateClientMutationVariables,
} from "../../generated/graphql"
import { clientFromKtg } from "./transform/client-transform"
import { useStream, useUpdate } from "./data-ops"
import { KooptianPrefs } from "../../entity/kooptian-prefs"
import { useAuth } from "../auth/auth-context"
import JsonSafe from "../json-safe"

export type KooptianClients = {
  readonly kooptian: Kooptian
  readonly clients: ReadonlyArray<Client>
}

const INIT_CLIENTS = gql`
  query InitClients($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      email
      first_name
      id
      last_name
      phone_number
      prefs
      management_rate
      hostfully_client {
        blob
      }
      realtiesByCustomClientId_aggregate {
        aggregate {
          count
        }
      }
      realties_aggregate {
        aggregate {
          count
        }
      }
    }
  }
`

const STREAM_CLIENTS = gql`
  subscription StreamClients($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      email
      first_name
      id
      last_name
      phone_number
      prefs
      management_rate
      hostfully_client {
        blob
      }
      realtiesByCustomClientId_aggregate {
        aggregate {
          count
        }
      }
      realties_aggregate {
        aggregate {
          count
        }
      }
    }
  }
`

const UPDATE_CLIENT = gql`
  mutation UpdateClient($id: uuid!, $prefs: jsonb, $management_rate: numeric) {
    update_client(
      where: { id: { _eq: $id } }
      _set: { management_rate: $management_rate, prefs: $prefs }
    ) {
      returning {
        prefs
        management_rate
      }
    }
  }
`

export const useClientStream = (): KtgResult<KooptianClients> => {
  return useStream<InitClientsQuery, KooptianClients>(
    "clients",
    INIT_CLIENTS,
    STREAM_CLIENTS,
    (data, kooptian) => ({
      clients: data.client
        .filter(
          (c) =>
            c.realtiesByCustomClientId_aggregate?.aggregate?.count ||
            c.realties_aggregate?.aggregate?.count ||
            0
        )
        .map((c) => clientFromKtg(c))
        .sortStable((a, b) => {
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
        }),
      kooptian,
    })
  )
}

export const useUpdateClient = (): ((value: Client) => Promise<Client>) => {
  const [doUpdate] = useMutation<UpdateClientMutation, UpdateClientMutationVariables>(
    UPDATE_CLIENT,
    {
      optimisticResponse: (vars) => {
        return {
          __typename: "mutation_root",
          update_client: {
            __typename: "client_mutation_response",
            returning: [
              {
                __typename: "client",
                management_rate: vars.management_rate,
                prefs: vars.prefs,
              },
            ],
          },
        }
      },
    }
  )
  return async (value) => {
    const { managementRate } = value
    const { data, errors } = await doUpdate({
      variables: {
        id: value.id,
        prefs: undefined,
        management_rate: managementRate,
      },
    })
    const result = data?.update_client?.returning[0]
    if (errors || !result) {
      throw new Error(`error updating client: ${JsonSafe.stringify(errors)}`)
    }
    return { ...value, managementRate: result.management_rate }
  }
}
