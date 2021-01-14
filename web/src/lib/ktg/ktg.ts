import fetch from "isomorphic-unfetch"
import { SubscriptionClient } from "subscriptions-transport-ws"
import {
  ApolloClient,
  ApolloError,
  ApolloLink,
  HttpLink,
  InMemoryCache,
  NormalizedCacheObject,
  ServerParseError,
  split,
} from "@apollo/client"
import { WebSocketLink } from "@apollo/client/link/ws"
import { be } from "../nulls"
import { getMainDefinition } from "@apollo/client/utilities"
import { FragmentDefinitionNode, OperationDefinitionNode } from "graphql"
import { onError } from "@apollo/client/link/error"
import { ServerError } from "@apollo/client/link/utils"
import JsonSafe from "../json-safe"
import { AUTH0_BYPASS } from "../auth/auth-dev"

export type KtgState = { ktg: KtgClient }

export type KtgClient = ApolloClient<NormalizedCacheObject>

// This prevents the client from reinitializing between page transitions.
let globalApolloClient: KtgClient | undefined
let globalAccessToken: string | undefined

const isServerError: (
  e: Error | ServerError | ServerParseError | undefined
) => ServerError | undefined = (e) => {
  if (e?.name === "ServerError") {
    return e as ServerError
  }
  return undefined
}

const createErrorLink = (onAuthError: (e: ServerError) => void) => {
  return onError(({ networkError }) => {
    if (networkError) {
      console.error("network error: ", JsonSafe.stringify(networkError))
    }
    const serverError = isServerError(networkError)
    if (serverError?.statusCode === 401 || serverError?.statusCode === 403) {
      // log out
      onAuthError(serverError)
    }
    if (serverError?.message?.toLowerCase().indexOf("JWTExpired")) {
      onAuthError(serverError)
    }
  })
}

const createHttpLink = (accessToken: string) => {
  const headers = AUTH0_BYPASS
    ? {
      "x-hasura-user-id": AUTH0_BYPASS.username,
      "x-hasura-admin-secret": AUTH0_BYPASS.secret,
    }
    : { authorization: `Bearer ${accessToken}` }
  return new HttpLink({
    uri: `http${be(process.env.NEXT_PUBLIC_HASURA_TLS) === "true" ? "s" : ""}://${be(
      process.env.NEXT_PUBLIC_HASURA_URL
    )}/v1/graphql`,
    credentials: "include",
    headers,
    fetch,
  })
}

const createWsLink = (accessToken: string) => {
  const headers = AUTH0_BYPASS
    ? {
      "x-hasura-user-id": AUTH0_BYPASS.username,
      "x-hasura-admin-secret": AUTH0_BYPASS.secret,
    }
    : { authorization: accessToken ? `Bearer ${accessToken}` : "" }

  return new WebSocketLink(
    new SubscriptionClient(
      `ws${be(process.env.NEXT_PUBLIC_HASURA_TLS) === "true" ? "s" : ""}://${be(
        process.env.NEXT_PUBLIC_HASURA_URL
      )}/v1/graphql`,
      {
        lazy: true,
        reconnect: true,
        connectionParams: async () => {
          return {
            authToken: accessToken,
            headers,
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

const createLink: (accessToken: string, onAuthError: (e: ServerError) => void) => ApolloLink = (
  accessToken,
  onAuthError
) => {
  return createErrorLink(onAuthError).concat(
    split(
      // split based on operation type
      ({ query }) => {
        const definition = isOperationDefinition(getMainDefinition(query))
        return definition?.operation === "subscription"
      },
      createWsLink(accessToken),
      createHttpLink(accessToken)
    )
  )
}
export const getOrCreateKtgClient = (
  accessToken: string,
  onAuthError: (e: ServerError) => void
): KtgState => {
  if (accessToken === globalAccessToken && !!globalApolloClient) {
    return { ktg: globalApolloClient }
  }
  const ssrMode = !process.browser
  if (ssrMode) {
    throw new Error("should not be trying to execute this on the server")
  }
  const ktg = new ApolloClient({
    ssrMode,
    link: createLink(accessToken, onAuthError),
    cache: new InMemoryCache().restore({}),
  })
  globalApolloClient = ktg
  globalAccessToken = accessToken
  return { ktg }
}

export type KtgResultWithData<T> = {
  data: T
  error?: undefined
  loading: false
}

export type KtgAbsence =
  | {
      data?: undefined
      error?: ApolloError | Error
      loading: true
    }
  | {
      data?: undefined
      error: ApolloError | Error
      loading: boolean
    }

export type KtgResult<T> = KtgResultWithData<T> | KtgAbsence

export type Mutator<T> = [mutate: () => void, result: KtgResult<T>]

export const isReady = <T>(r: KtgResult<T>): r is KtgResultWithData<T> => {
  return !!r.data && !r.error && !r.loading
}
