import fetch from "isomorphic-unfetch"
import { SubscriptionClient } from "subscriptions-transport-ws"
import {
  ApolloClient,
  ApolloLink,
  ApolloQueryResult,
  FetchResult,
  HttpLink,
  InMemoryCache,
  NormalizedCacheObject,
  OperationVariables,
  QueryOptions,
  split,
} from "@apollo/client"
import { getMainDefinition, Observable } from "@apollo/client/utilities"
import { WebSocketLink } from "@apollo/client/link/ws"
import { mustBe } from "../nulls"
import { FragmentDefinitionNode, OperationDefinitionNode } from "graphql"
import { DataProxy } from "@apollo/client/cache"
import { MutationOptions, SubscriptionOptions } from "@apollo/client/core/watchQueryOptions"

type KtOperationVariables = OperationVariables & { username: string }

export class KtgClient {
  private readonly client: ApolloClient<NormalizedCacheObject>
  readonly accessToken: string
  readonly username: string

  constructor(client: ApolloClient<NormalizedCacheObject>, accessToken: string, username: string) {
    this.client = client
    this.accessToken = accessToken
    this.username = username
  }

  // noinspection JSUnusedGlobalSymbols
  async queryKt<T, TVariables extends OperationVariables = OperationVariables>(
    options: QueryOptions<TVariables, T>
  ): Promise<ApolloQueryResult<T>> {
    return await this.client.query({ ...options, variables: this.withUsername(options.variables) })
  }

  subscribeKt<T, TVariables extends OperationVariables = OperationVariables>(
    options: SubscriptionOptions<TVariables, T>
  ): Observable<FetchResult<T>> {
    return this.client.subscribe({ ...options, variables: this.withUsername(options.variables) })
  }

  async mutateKt<T, TVariables = KtOperationVariables>(
    options: MutationOptions<T, TVariables>
  ): Promise<FetchResult<T>> {
    return await this.client.mutate({ ...options, variables: this.withUsername(options.variables) })
  }

  stop(): void {
    this.client
      .resetStore()
      .then()
      .catch((e) => console.warn("could not reset local state:", e))
    this.client.stop()
  }

  // noinspection JSUnusedLocalSymbols
  private read<T, TVariables = OperationVariables>(
    options: DataProxy.Query<TVariables, T>
  ): T | null {
    // keeping this here for later as a reminder in case we want to introduce cached querying
    // sorry not sorry @YAGNI
    return this.client.readQuery(options)
  }

  private withUsername<TVariables extends OperationVariables = OperationVariables>(
    variables?: TVariables
  ): TVariables {
    const oldVariables = (variables || {}) as TVariables
    return { ...oldVariables, username: this.username }
  }
}

// This prevents the client from reinitializing between page transitions.
let globalKtgClient: KtgClient | undefined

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

export const getCurrentKtgClient: () => KtgClient | undefined = () => globalKtgClient

export const getOrCreateKtgClient = (accessToken: string, username: string): KtgClient => {
  const ssrMode = !process.browser
  if (ssrMode) {
    throw new Error("cannot execute this on the server")
  }
  if (accessToken === globalKtgClient?.accessToken) {
    return globalKtgClient
  }
  globalKtgClient?.stop()
  globalKtgClient = new KtgClient(
    new ApolloClient({
      ssrMode,
      link: createSplitLink(accessToken),
      cache: new InMemoryCache().restore({}),
    }),
    accessToken,
    username
  )
  return globalKtgClient
}
