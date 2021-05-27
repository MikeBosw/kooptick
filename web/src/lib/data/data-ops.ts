import { Omit } from "@material-ui/core"
import { TypedDocumentNode, useMutation, useQuery } from "@apollo/client"
import { NamedKtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import { useEffect, useState } from "react"
import JsonSafe from "../json-safe"
import Kooptian from "../../entity/kooptian"
import { IS_DEV } from "../env/env"
import { Cookies } from "../cookies"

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
  ): NamedKtgResult<T> => {
  if (!process.browser) {
    return { name, loading: true }
  }
  const { kooptian, ktg } = useAuth()
  if (!kooptian) {
    return { name, loading: false, error: NOT_SIGNED_IN }
  }
  const [recentInfo, setRecentInfo] = useState<InitQuery>()
  const [subscribed, setSubscribed] = useState(false)
  const { username } = kooptian
  const variablesToUse = ({ username, ...variables } as unknown) as V & { username: string }
  const { data: info, error, loading, subscribeToMore } = useQuery<
    InitQuery,
    V & { username: string }
  >(init, { variables: variablesToUse, fetchPolicy: "cache-first" })
  useEffect(() => {
    if (info) {
      setRecentInfo(info)
    }
    if (IS_DEV && recentInfo && !info) {
      console.warn(`previously had data for ${name}, now don't:`, { info, error, loading })
    }
  }, [info])
  useEffect(() => {
    if (subscribed) {
      return
    }
    if (IS_DEV && name === "prefs" && ktg && Cookies.get("LOG_APOLLO_CACHE_PREF_DIFFS")) {
      ktg.cache.watch({
        id: name,
        variables: variablesToUse,
        query: init,
        callback: (diff) => {
          console.log(`${name} diff detected:`, diff)
        },
        optimistic: true,
      })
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
    return { name, error, loading: false }
  }
  if (loading) {
    return { name, error, loading }
  }
  let data: T
  if (info) {
    data = transform(info, kooptian)
  } else {
    if (!recentInfo) {
      // not loading, no error... and yet, no data. maybe this happens when the query is initiated
      // the very first time? in any case, it does happen.
      return { name, loading: true }
    } else {
      // this is just odd. I don't know how we go from having data to no data. use the most recent.
      data = transform(recentInfo, kooptian)
    }
  }
  return { name, data, error, loading }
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
