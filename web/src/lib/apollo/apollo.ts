import { SubscriptionClient } from "subscriptions-transport-ws"
import { ApolloClient, InMemoryCache, NormalizedCacheObject } from "@apollo/client"
import { WebSocketLink } from "@apollo/client/link/ws"
import { mustBe } from "../nulls"

// This prevents the client from reinitializing between page transitions.
let globalApolloClient: ApolloClient<NormalizedCacheObject> | undefined
let globalAccessToken: string | undefined

const createWSLink = (accessToken: string) => {
  return new WebSocketLink(
    new SubscriptionClient(
      `ws${mustBe(process.env.NEXT_PUBLIC_HASURA_TLS) === "true" ? "s" : ""}://${mustBe(
        process.env.NEXT_PUBLIC_HASURA_URL
      )}/v1/graphql`,
      {
        lazy: true,
        reconnect: true,
        connectionParams: async () => {
          return {
            authToken: accessToken,
            headers: {
              authorization: accessToken ? `Bearer ${accessToken}` : "",
            },
          }
        },
      }
    )
  )
}

export const getOrCreateApolloClient = (
  accessToken: string
): ApolloClient<NormalizedCacheObject> => {
  if (accessToken === globalAccessToken && !!globalApolloClient) {
    return globalApolloClient
  }
  const ssrMode = !process.browser
  if (ssrMode) {
    throw new Error("cannot execute this on the server")
  }
  const link = createWSLink(accessToken)
  const apolloClient = new ApolloClient({
    ssrMode,
    link,
    cache: new InMemoryCache().restore({}),
  })
  globalApolloClient = apolloClient
  globalAccessToken = accessToken
  return apolloClient
}
