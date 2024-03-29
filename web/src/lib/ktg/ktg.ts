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
import { ktgHeaders } from "../auth/auth-dev"
import { LocalStorageWrapper, persistCacheSync } from "apollo3-cache-persist"
import { Cookies } from "../cookies"
import { Env, IS_DEV } from "../env/env"
import { NetworkError } from "@apollo/client/errors"

export type KtgState = { ktg: KtgClient }

export type KtgClient = ApolloClient<NormalizedCacheObject>

const USE_LOCAL_STORAGE_CACHE = "use_local_storage_cache"

const getHasuraUrl = (protocol: "http" | "ws"): string => {
  const tls = be(process.env.NEXT_PUBLIC_HASURA_TLS) === "true" ? "s" : ""
  const port = process.env.NEXT_PUBLIC_HASURA_PORT || (tls ? 443 : 80)
  if (!process.env.NEXT_PUBLIC_HASURA_URL && !IS_DEV) {
    throw new Error("Hasura URL must be specified in Production")
  }
  const hostname = (Env.browser && window.location.hostname) || "localhost"
  const uri = process.env.NEXT_PUBLIC_HASURA_URL || `${hostname}:${port}`
  return `${protocol}${tls}://${uri}/v1/graphql`
}

const HASURA_HTTP_URI = getHasuraUrl("http")
const HASURA_WS_URI = getHasuraUrl("ws")

// This prevents the client from reinitializing between page transitions.
let globalApolloClient: KtgClient | undefined
let globalAccessToken: string | undefined

const isServerError: (
  e: Error | ServerError | ServerParseError | NetworkError | undefined
) => ServerError | undefined = (e) => {
  if (e?.name === "ServerError") {
    return e as ServerError
  }
  return undefined
}

const createErrorLink = (onAuthError: (e: ServerError) => void) => {
  return onError(({ operation: { query, variables }, networkError }) => {
    if (networkError) {
      console.error("network error: ", JsonSafe.stringify(networkError), { query, variables })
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
  const headers = ktgHeaders({ authorization: `Bearer ${accessToken}` })
  return new HttpLink({
    uri: HASURA_HTTP_URI,
    credentials: "include",
    headers,
    fetch,
  })
}

const createWsLink = (accessToken: string) => {
  const headers = ktgHeaders({ authorization: accessToken ? `Bearer ${accessToken}` : "" })
  return new WebSocketLink(
    new SubscriptionClient(HASURA_WS_URI, {
      lazy: true,
      reconnect: true,
      connectionParams: async () => {
        return {
          authToken: accessToken,
          headers,
        }
      },
    })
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
  const ssrMode = !Env.browser
  if (ssrMode) {
    throw new Error("should not be trying to execute this on the server")
  }
  const cache = new InMemoryCache({
    // a note about all these no-op merge policies. returning the incoming value has the same
    // effect on the cache as if we didn't specify a merge function at all, but if we didn't,
    // Apollo would also print a warning whenever a request got deleted.
    typePolicies: {
      Subscription: {
        fields: {
          import_refresh_request: {
            merge: (existing, incoming) => {
              return incoming
            },
          },
        },
      },
      Query: {
        fields: {
          import_refresh_request: {
            merge: (existing, incoming) => {
              return incoming
            },
          },
        },
      },
      Mutation: {
        fields: {
          delete_import_refresh_request: {
            merge: (existing, incoming) => {
              return incoming
            },
          },
        },
      },
      invoice: {
        keyFields: ["id"],
      },
      activity_revision: {
        keyFields: ["id", "revision"],
      },
      booking_revision: {
        keyFields: ["id", "revision"],
      },
      booking_valuation_revision: {
        keyFields: ["id", "revision"],
      },
      realty_revision: {
        keyFields: ["id", "revision"],
      },
      realty_email_revision: {
        keyFields: ["realty_id", "revision"],
      },
      client_revision: {
        keyFields: ["id", "revision"],
      },
      invoice_revision: {
        keyFields: ["id", "revision"],
      },
      invoice_activity_revision: {
        keyFields: ["id", "revision"],
      },
      invoice_booking_revision: {
        keyFields: ["id", "revision"],
      },
      hostfully_booking_lead_revision: {
        keyFields: ["hostfully_id", "revision"],
      },
      hostfully_booking_order_revision: {
        keyFields: ["hostfully_lead_id", "revision"],
      },
      hostfully_client_revision: {
        keyFields: ["hostfully_id", "revision"],
      },
      hostfully_realty_revision: {
        keyFields: ["hostfully_id", "revision"],
      },
      kooptian_subscription_revision: {
        keyFields: ["kooptian_id", "revision"],
      },
    },
  })
  if (Env.browser && Cookies.get(USE_LOCAL_STORAGE_CACHE) === "yes") {
    persistCacheSync({
      cache,
      storage: new LocalStorageWrapper(window.localStorage),
      debounce: 10000,
    })
  }
  const ktg = new ApolloClient({
    ssrMode,
    link: createLink(accessToken, onAuthError),
    cache,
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

export type NamedKtgResult<T> = KtgResult<T> & {
  name: string
}

export type LazyResult<T> = {
  result: NamedKtgResult<T>
  fetch: () => void
}

export const isReady = <T>(r: KtgResult<T>): r is KtgResultWithData<T> => {
  return !!r.data && !r.error && !r.loading
}
