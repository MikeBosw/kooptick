import { SubscriptionClient } from 'subscriptions-transport-ws'
import { WebSocketLink } from 'apollo-link-ws'
import { ApolloClient } from 'apollo-client'
import { InMemoryCache, NormalizedCacheObject } from 'apollo-cache-inmemory'
import { ExecutionResult } from 'apollo-link/lib/types'

// This component streams data from the server. It happens to use GraphQL and WebSockets.
// One or both of those could change as need be without, in principle, toooo much hassle.

const GRAPH_URL = `${process.env.GATSBY_GRAPH_URL}`

export type StreemResult<T> = ExecutionResult<T> & {
  extensions?: Record<string, any>
  context?: Record<string, any>
}

export interface StreemSubscriber<T> {
  getQuery: (userId: string) => { query: any; variables: any }
  onUpdate: (result: StreemResult<T>) => void
  onDisconnect: () => void
}

export class Streem {
  private client?: ApolloClient<NormalizedCacheObject>
  private accessToken?: string
  private readonly subscribers: [StreemSubscriber<any>]

  constructor(subscribers: [StreemSubscriber<any>]) {
    this.subscribers = subscribers
  }

  onSignOut() {
    if (!this.client) {
      return
    }
    this.client.stop()
    this.client.clearStore().then()
    this.accessToken = undefined
    this.client = undefined
  }

  onAuthRefresh(accessToken: string) {
    this.accessToken = accessToken
  }

  onAuth(accessToken: string, userId: string) {
    this.accessToken = accessToken
    if (this.client) {
      return
    }
    console.log('streem initializing')
    const client = new ApolloClient({
      link: this.wsLink(),
      cache: new InMemoryCache()
    })
    for (const subscriber of this.subscribers) {
      client.subscribe(subscriber.getQuery(userId)).subscribe({
        next: result => {
          subscriber.onUpdate(result)
        },
        error: error => {
          console.log(
            'error from Streem! attempted query',
            subscriber.getQuery(userId),
            '- got error',
            error
          )
        }
      })
    }
    this.client = client
  }

  private wsLink() {
    return new WebSocketLink(
      new SubscriptionClient(GRAPH_URL, {
        lazy: true,
        reconnect: true,
        connectionParams: () => {
          return {
            authToken: `${this.accessToken}`,
            headers: {
              authorization: `Bearer ${this.accessToken}`
            }
          }
        }
      })
    )
  }
}
