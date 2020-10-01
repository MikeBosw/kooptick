import fetch from "isomorphic-unfetch"
import { SubscriptionClient } from "subscriptions-transport-ws"
import {
  ApolloClient,
  ApolloError,
  ApolloLink,
  DocumentNode,
  HttpLink,
  InMemoryCache,
  NormalizedCacheObject,
  OperationVariables,
  split,
  SubscriptionHookOptions,
  TypedDocumentNode,
  useSubscription,
} from "@apollo/client"
import { WebSocketLink } from "@apollo/client/link/ws"
import { mustBe } from "../nulls"
import { getMainDefinition } from "@apollo/client/utilities"
import { FragmentDefinitionNode, OperationDefinitionNode } from "graphql"

export type KtgClient = ApolloClient<NormalizedCacheObject>

// This prevents the client from reinitializing between page transitions.
let globalApolloClient: KtgClient | undefined
let globalAccessToken: string | undefined
let globalUsername: string | undefined

const createHttpLink = (accessToken: string) => {
  return new HttpLink({
    uri: `http${mustBe(process.env.NEXT_PUBLIC_HASURA_TLS) === "true" ? "s" : ""}://${mustBe(
      process.env.NEXT_PUBLIC_HASURA_URL
    )}/v1/graphql`,
    credentials: "include",
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
    fetch,
  })
}

const createWsLink = (accessToken: string) => {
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

const isOperationDefinition: (
  node: OperationDefinitionNode | FragmentDefinitionNode
) => OperationDefinitionNode | undefined = (node) => {
  return node.kind === "OperationDefinition" ? (node as OperationDefinitionNode) : undefined
}

const createSplitLink: (accessToken: string) => ApolloLink = (accessToken: string) => {
  return split(
    // split based on operation type
    ({ query }) => {
      const definition = isOperationDefinition(getMainDefinition(query))
      return definition?.operation === "subscription"
    },
    createWsLink(accessToken),
    createHttpLink(accessToken)
  )
}

export const getCurrentKtgClient: () => KtgClient | undefined = () => globalApolloClient

export const getOrCreateKtgClient = (accessToken: string, username: string): KtgClient => {
  if (accessToken === globalAccessToken && !!globalApolloClient) {
    return globalApolloClient
  }
  const ssrMode = !process.browser
  if (ssrMode) {
    throw new Error("cannot execute this on the server")
  }
  const link = createSplitLink(accessToken)
  const apolloClient = new ApolloClient({
    ssrMode,
    link,
    cache: new InMemoryCache().restore({}),
  })
  globalApolloClient = apolloClient
  globalAccessToken = accessToken
  globalUsername = username
  return apolloClient
}

type UseSubscriptionResult<TData, TVariables = OperationVariables> = {
  variables: TVariables | undefined
  loading: boolean
  data?: TData
  error?: ApolloError
}

export const useSubscriptionKt = <TData, TVariables = OperationVariables>(
  subscription: DocumentNode | TypedDocumentNode<TData, TVariables>,
  options?: SubscriptionHookOptions<TData, TVariables>
): UseSubscriptionResult<TData, TVariables> => {
  if (!globalUsername) {
    throw new Error("Kooptian is not logged in")
  }
  const variablesWithoutUsername = (options?.variables || {}) as TVariables
  const variables = { ...variablesWithoutUsername, username: globalUsername }
  return useSubscription(subscription, { ...options, variables })
}
