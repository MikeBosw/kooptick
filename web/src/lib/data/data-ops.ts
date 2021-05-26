import { Omit } from "@material-ui/core"
import { TypedDocumentNode, useMutation, useQuery } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import { useEffect, useState } from "react"
import { be } from "../nulls"
import JsonSafe from "../json-safe"
import Kooptian from "../../entity/kooptian"

// According to apollographql.com/docs/angular/features/subscriptions/#when-to-use-subscriptions, we
// should not be using a subscription by itself. "In most cases, intermittent polling or manual
// re-fetching are actually the best way to keep your client up to date." That's because
// subscriptions don't use the local cache, which means you can't reflect user updates instantly.

type SubscriptionFor<InitQuery extends { readonly __typename?: "query_root" }> = Omit<
  InitQuery,
  "__typename"
> & { readonly __typename?: "subscription_root" }

export const useStream = <
  InitQuery extends { readonly __typename?: "query_root" },
  T,
  V = Record<string, never>
>(
    name: string,
    init: TypedDocumentNode<InitQuery, V>,
    stream: TypedDocumentNode<SubscriptionFor<InitQuery>, { username: string }>,
    transform: (data: InitQuery, kooptian: Kooptian) => T,
    variables?: Omit<V, "username">
  ): KtgResult<T> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const [subscribed, setSubscribed] = useState(false)
  const { username } = kooptian
  const variablesToUse = ({ username, ...variables } as unknown) as V & { username: string }
  const { data: info, error, loading, subscribeToMore } = useQuery<
    InitQuery,
    V & { username: string }
  >(init, { variables: variablesToUse, fetchPolicy: "cache-first" })
  useEffect(() => {
    if (subscribed) {
      return
    }
    console.log(`subscribing to ${name} stream`)
    subscribeToMore<SubscriptionFor<InitQuery>, V & { username: string }>({
      document: stream,
      variables: variablesToUse,
      updateQuery: (previousQueryResult, { subscriptionData }) => {
        if (!subscriptionData.data) {
          return previousQueryResult
        }
        const newQueryResult: InitQuery = {
          __typename: "query_root",
          ...subscriptionData.data,
        }
        return newQueryResult
      },
    })
    setSubscribed(true)
  }, [subscribed])
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { error, loading }
  }
  if (!info) {
    console.warn(`it's weird that data (${name}) would be ${info} with`, { error, loading })
    return { loading: true }
  }
  const data = transform(info, kooptian)
  return { data, error, loading }
}

type UpdateVars<T> = { kooptian_id?: string; username?: string; value: T }

export const useUpdate = <T, Update>(
  name: string,
  update: TypedDocumentNode<Update, UpdateVars<T>>,
  optimisticResponse: (vars: UpdateVars<T>) => Update,
  variablesToUse?: { [k in keyof Omit<UpdateVars<T>, "value">]: boolean }
): ((value: T) => Promise<T>) => {
  const { kooptian } = useAuth()
  const [doUpdate] = useMutation<Update, UpdateVars<T>>(update, {
    optimisticResponse,
  })
  return async (value: T) => {
    if (!kooptian) {
      throw new Error(`non-logged-in Kooptian was somehow invited to update a ${name}`)
    }
    const variables: UpdateVars<T> = { value }
    if (!variablesToUse || variablesToUse?.kooptian_id) {
      variables.kooptian_id = kooptian.id
    }
    if (!variablesToUse || variablesToUse?.username) {
      variables.username = kooptian.username
    }
    const { errors } = await doUpdate({ variables })
    if (errors) {
      throw new Error(`error updating ${name}: ${JsonSafe.stringify(errors)}`)
    }
    return value
  }
}
