import { gql, useSubscription } from "@apollo/client"
import Kooptian from "../../entity/kooptian"
import Client, { ClientMeta } from "../../entity/client"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import { StreamClientsSubscription } from "../../generated/graphql"
import { be } from "../nulls"
import { clientFromKtg } from "./transform/client-transform"

let cached: KooptianClients | undefined

export type KooptianClients = {
  readonly kooptian: Kooptian
  readonly clients: ReadonlyArray<Client>
}

const STREAM_ALL = gql`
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

export const useClientStream = (): KtgResult<KooptianClients> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const { data: info, error, loading } = useSubscription<StreamClientsSubscription>(STREAM_ALL, {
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

  const clients: ReadonlyArray<Client> = be(info)
    .client.filter(
      (c) =>
        c.realtiesByCustomClientId_aggregate?.aggregate?.count ||
        c.realties_aggregate?.aggregate?.count ||
        0
    )
    .map((c) => clientFromKtg(c))
    .sortStable((a, b) => {
      return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
    })

  const data = {
    clients,
    kooptian,
  }
  cached = data
  return { data, loading: false }
}
