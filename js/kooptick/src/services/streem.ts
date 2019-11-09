import { SubscriptionClient } from 'subscriptions-transport-ws'
import { WebSocketLink } from 'apollo-link-ws'
import { ApolloClient } from 'apollo-client'
import { InMemoryCache, NormalizedCacheObject } from 'apollo-cache-inmemory'
import { ApolloLink, concat, Operation } from 'apollo-link'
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

  // Supposedly this middleware allows the Apollo client's WS connection to use refreshed JWT's.
  // I imagine it only works because the WebSocket gets ungracefully disconnected and then auto-
  // reconnects with the new auth header, but maybe that's my ignorance about the WS protocol.
  private authLink() {
    const getToken = () => this.accessToken
    return new ApolloLink((operation, forward) => {
      const token = getToken()
      if (!token) {
        return (forward as any)(operation)
      }
      // Add the authorization to the headers for HTTP authentication
      operation.setContext({
        headers: {
          authorization: `Bearer ${token}`
        }
      })
      // Add onto payload for WebSocket authentication
      console.log('adding auth token to operation', operation)
      ;(operation as Operation & { authToken: string | undefined }).authToken = token
      ;(operation as Operation & { headers: any | undefined }).headers = {
        authorization: `Bearer ${token}`
      }
      // And now, back to our regularly scheduled program
      return (forward as any)(operation)
    })
  }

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
    if (!this.client) {
      this.client = new ApolloClient({
        link: concat(this.authLink(), this.wsLink()),
        cache: new InMemoryCache()
      })
      this.subscribeToRealty(userId)
    }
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
        connectionParams: {
          authToken: `${this.accessToken}`,
          headers: {
            authorization: `Bearer ${this.accessToken}`
          }
        }
      })
    )
  }
}
