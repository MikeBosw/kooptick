import { SubscriptionClient } from "subscriptions-transport-ws"
import { ApolloClient, InMemoryCache, NormalizedCacheObject } from "@apollo/client"
import { WebSocketLink } from "@apollo/client/link/ws"
import { mustBe } from "../nulls"

export type KtgState = { kooptian?: { id: string } }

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

export const createApolloClient = (
  initialState: NormalizedCacheObject,
  accessToken: string
): ApolloClient<NormalizedCacheObject> => {
  const ssrMode = !process.browser
  if (ssrMode) {
    throw new Error("cannot execute this on the server")
  }
  const link = createWSLink(accessToken)
  return new ApolloClient({
    ssrMode,
    link,
    cache: new InMemoryCache().restore(initialState),
  })
}
