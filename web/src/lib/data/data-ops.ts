import {
  LazyQueryResult,
  OperationVariables,
  TypedDocumentNode,
  useLazyQuery,
  useMutation,
  useQuery,
} from "@apollo/client"
import { LazyResult, NamedKtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import { useEffect, useState } from "react"
import JsonSafe from "../json-safe"
import Kooptian from "../../entity/kooptian"
import { Env, IS_DEV } from "../env/env"
import { Cookies } from "../cookies"
import { QueryLazyOptions } from "@apollo/client/react/types/types"

// According to apollographql.com/docs/angular/features/subscriptions/#when-to-use-subscriptions, we
// should not be using a subscription by itself. "In most cases, intermittent polling or manual
// re-fetching are actually the best way to keep your client up to date." That's because
// subscriptions don't use the local cache, which means you can't reflect user updates instantly.

type SubscriptionFor<InitQuery extends { readonly __typename?: "query_root" }> = Omit<
  InitQuery,
  "__typename"
> & { readonly __typename?: "subscription_root" }

export const useStreamLazy = <
  InitQuery extends { readonly __typename?: "query_root" },
  T,
  V extends OperationVariables = Record<string, never>
>(
    name: string,
    init: TypedDocumentNode<InitQuery, V>,
    stream: TypedDocumentNode<SubscriptionFor<InitQuery>, { username: string }>,
    reification: Reification<InitQuery, T>,
    variables?: Omit<V, "username">
  ): LazyResult<T> => {
  return useStreamImpl(
    name,
    init,
    stream,
    reification,
    { lazy: true, omitUsername: false },
    variables
  )
}

type Reification<InitQuery extends { readonly __typename?: "query_root" }, T> = {
  reify: (data: InitQuery, kooptian: Kooptian) => T
  getUniqueId?: (data: InitQuery) => { version: number; id: string }
}

type ReificationAsync<InitQuery extends { readonly __typename?: "query_root" }, T> = {
  reify: (data: InitQuery) => Promise<T>
}

export const useStream = <
  InitQuery extends { readonly __typename?: "query_root" },
  T,
  V extends OperationVariables = Record<string, never>
>(
    name: string,
    init: TypedDocumentNode<InitQuery, V>,
    stream: TypedDocumentNode<SubscriptionFor<InitQuery>, { username: string }>,
    reification: Reification<InitQuery, T>,
    variables?: Omit<V, "username"> | "no-username"
  ): NamedKtgResult<T> => {
  const { result } = useStreamImpl(
    name,
    init,
    stream,
    reification,
    { lazy: false, omitUsername: variables === "no-username" },
    variables === "no-username" ? undefined : variables
  )
  return result
}

const useStreamImpl = <
  InitQuery extends { readonly __typename?: "query_root" },
  T,
  V extends OperationVariables = Record<string, never>
>(
    name: string,
    init: TypedDocumentNode<InitQuery, V>,
    stream: TypedDocumentNode<SubscriptionFor<InitQuery>, { username: string }>,
    reification: Reification<InitQuery, T>,
    options: { lazy: boolean; omitUsername: boolean },
    variables?: Omit<V, "username">
  ): LazyResult<T> => {
  if (!Env.browser) {
    return {
      result: { name, loading: true },
      fetch: () => console.log("fetch called imperatively outside browser, no-op"),
    }
  }
  const { kooptian, ktg } = useAuth()
  const [recentInfo, setRecentInfo] = useState<InitQuery>()
  const [subscribed, setSubscribed] = useState(false)
  const { username } = kooptian || { username: undefined }
  type VariablesWithUsername = V & { username?: string }
  const variablesToUse = options.omitUsername
    ? (variables as VariablesWithUsername)
    : ({ username, ...variables } as unknown as VariablesWithUsername)
  let queryResult: Pick<
    LazyQueryResult<InitQuery, V>,
    "data" | "error" | "loading" | "subscribeToMore"
  >
  let fetch: (options?: QueryLazyOptions<VariablesWithUsername>) => void
  if (!options.lazy) {
    queryResult = useQuery<InitQuery, VariablesWithUsername>(init, {
      variables: variablesToUse,
      fetchPolicy: "cache-first",
    })
    fetch = () => console.log("fetch called imperatively for non-lazy stream, this is a bug")
  } else {
    const [fetchData, queryResultLazy] = useLazyQuery<InitQuery, VariablesWithUsername>(init, {
      variables: variablesToUse,
      fetchPolicy: "cache-first",
    })
    queryResult = queryResultLazy
    fetch = () => {
      console.log(`fetching ${name} with vars`, variablesToUse)
      fetchData({ variables: variablesToUse }).then()
    }
  }
  const { data: info, error, loading, subscribeToMore } = queryResult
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
    if (!subscribeToMore) {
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
    subscribeToMore<SubscriptionFor<InitQuery>, VariablesWithUsername>({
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
  const reify = (): LazyResult<T> => {
    if (!kooptian) {
      return {
        result: { name, loading: false, error: NOT_SIGNED_IN },
        fetch: () => console.log("fetch called imperatively but not logged in, no-op"),
      }
    }
    if (error) {
      return {
        result: { name, error, loading: false },
        fetch: () => console.log("fetch called after error already returned, no-op"),
      }
    }
    if (loading) {
      return {
        result: { name, error, loading },
        fetch: () => console.log("fetch called after loading already started, no-op"),
      }
    }
    let data: T
    if (info) {
      try {
        data = reification.reify(info, kooptian)
      } catch (e) {
        console.error(`transformation failed: ${e}`, { info, kooptian })
        let error: Error
        if (e instanceof Error) {
          error = e
        } else {
          error = new Error(`${e}`)
        }
        return { result: { name, loading: false, error }, fetch }
      }
    } else {
      if (!recentInfo) {
        // not loading, no error... and yet, no data. maybe this happens when the query is initiated
        // the very first time? in any case, it does happen.
        return { result: { name, loading: true }, fetch }
      } else {
        // this is just odd. I don't know how we go from having data to no data. use the most recent.
        data = reification.reify(recentInfo, kooptian)
      }
    }
    return {
      result: {
        name,
        data,
        error,
        loading,
      },
      fetch,
    }
  }
  return reify()
}

export const useStreamAsync = <
  InitQuery extends { readonly __typename?: "query_root" },
  T,
  V extends OperationVariables = Record<string, never>
>(
    name: string,
    init: TypedDocumentNode<InitQuery, V>,
    stream: TypedDocumentNode<SubscriptionFor<InitQuery>, { username: string }>,
    reification: ReificationAsync<InitQuery, T>,
    variables?: Omit<V, "username">
  ): LazyResult<T> => {
  const intermediate = useStreamLazy<InitQuery, InitQuery, V>(
    name,
    init,
    stream,
    { reify: (v) => v },
    variables
  )
  const [reified, setReified] = useState<T>()
  const { result: resultIntermediate, fetch: fetchIntermediate } = intermediate
  const [didBeginReification, setDidBeginReification] = useState(false)
  useEffect(() => {
    if (didBeginReification || !resultIntermediate.data) {
      return
    }
    setDidBeginReification(true)
    let cancelled = false
    reification.reify(resultIntermediate.data).then((reified) => {
      if (cancelled) {
        return
      }
      setReified(reified)
    })
    return () => {
      cancelled = true
    }
  }, [resultIntermediate, resultIntermediate.data, didBeginReification])
  if (resultIntermediate.loading || reified === undefined || reified === null) {
    return { result: { name, loading: true }, fetch: fetchIntermediate }
  } else if (resultIntermediate.error) {
    return {
      result: { name, error: resultIntermediate.error, loading: false },
      fetch: fetchIntermediate,
    }
  } else {
    return { result: { name, data: reified as T, loading: false }, fetch: fetchIntermediate }
  }
}

type UpdateVars<T> = { kooptian_id?: string; username?: string; value: T }

export const useUpdate = <T, Update>(
  name: string,
  update: TypedDocumentNode<Update, UpdateVars<T>>,
  optimisticResponse: (vars: UpdateVars<T>) => Update,
  variablesToUse: { [k in keyof Omit<UpdateVars<T>, "value">]: boolean }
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
