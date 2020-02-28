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
  getUniqueName(): string
  getQuery: (userId: string) => { query: any; variables: any } | undefined
  onUpdate: (result: StreemResult<T>) => void
  onDisconnect: () => void
}

export abstract class ModifiableStreemSubscriber<T> implements StreemSubscriber<T> {
  abstract getQuery(userId: string): { query: any; variables: any } | undefined
  abstract onDisconnect(): void
  abstract onUpdate(result: StreemResult<T>): void
  abstract getUniqueName(): string

  private _streem: Streem | undefined

  set streem(value: Streem | undefined) {
    this._streem = value
  }

  triggerChange() {
    if (this._streem) {
      this._streem.onSubscriptionModified(this)
    }
  }
}

export class Streem {
  public client?: ApolloClient<NormalizedCacheObject>
  private accessToken?: string
  private readonly subscribers: [StreemSubscriber<any>]
  private readonly subscriptionBySubscriberName: Map<string, ZenObservable.Subscription>
  private userId?: string

  constructor(subscribers: [StreemSubscriber<any>]) {
    subscribers.forEach((subscriber: StreemSubscriber<any>) => {
      if (subscriber instanceof ModifiableStreemSubscriber) {
        subscriber.streem = this
      }
    })
    this.subscribers = subscribers
    this.subscriptionBySubscriberName = new Map()
  }

  onSignOut() {
    if (!this.client) {
      return
    }
    this.client.stop()
    this.client.clearStore().then()
    this.subscriptionBySubscriberName.clear()
    this.userId = undefined
    this.accessToken = undefined
    this.client = undefined
  }

  onAuthRefresh(accessToken: string) {
    this.accessToken = accessToken
  }

  onAuth(accessToken: string, userId: string) {
    this.accessToken = accessToken
    this.userId = userId
    if (this.client) {
      return
    }
    console.log('streem initializing')
    const client = new ApolloClient({
      link: this.wsLink(),
      cache: new InMemoryCache()
    })
    this.subscribeAll(userId, client)
    this.client = client
  }

  private subscribeAll(userId: string, client: ApolloClient<NormalizedCacheObject>) {
    for (const subscriber of this.subscribers) {
      const query = subscriber.getQuery(userId)
      if (!query) {
        continue
      }
      const subscriptionAlready = this.subscriptionBySubscriberName.get(subscriber.getUniqueName())
      if (subscriptionAlready) {
        console.log('Not subscribing to', subscriber.getUniqueName(), "because it's already there.")
        continue
      }
      console.log('Subscribing to', subscriber.getUniqueName())
      const subscription = client.subscribe(query).subscribe({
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
      this.subscriptionBySubscriberName.set(subscriber.getUniqueName(), subscription)
    }
  }

  onSubscriptionModified(subscriber: StreemSubscriber<any>) {
    if (!this.client || !this.userId) {
      return
    }
    console.log('subscription modified:', subscriber.getUniqueName())
    const subscription = this.subscriptionBySubscriberName.get(subscriber.getUniqueName())
    if (subscription) {
      subscription.unsubscribe()
    }
    this.subscriptionBySubscriberName.delete(subscriber.getUniqueName())
    this.subscribeAll(this.userId, this.client)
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
