import { SubscriptionClient } from 'subscriptions-transport-ws'
import { WebSocketLink } from 'apollo-link-ws'
import { ApolloClient } from 'apollo-client'
import { InMemoryCache, NormalizedCacheObject } from 'apollo-cache-inmemory'
import gql from 'graphql-tag'

const GRAPH_URL = `${process.env.GATSBY_GRAPH_URL}`

const GET_REALTIES = window
  ? gql`
      subscription($userId: Int!) {
        realties_realty(where: { user_id: { _eq: $userId } }) {
          address
          id
          name
        }
      }
    `
  : gql``

export class Streem {
  private client?: ApolloClient<NormalizedCacheObject>
  private accessToken?: string

  disconnect() {
    if (!this.client) {
      return
    }
    this.client.stop()
    this.client.clearStore().then()
    this.client = undefined
  }

  connect(accessToken: string, userId: number) {
    this.accessToken = accessToken
    if (this.client) {
      return
    }
    this.client = new ApolloClient({
      link: this.wsLink(),
      cache: new InMemoryCache()
    })
    this.subscribeToRealty(userId)
  }

  subscribeToRealty(userId: number) {
    if (!this.client) {
      throw new Error('not connected')
    }
    this.client
      .subscribe({
        query: GET_REALTIES,
        variables: { userId: userId }
      })
      .subscribe({
        next: value => {
          console.log('update from Streem!', value)
        },
        error: errorValue => {
          console.log('error from Streem!', errorValue)
        }
      })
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
