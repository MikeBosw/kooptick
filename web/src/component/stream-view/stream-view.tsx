import { isReady, NamedKtgResult } from "../../lib/ktg/ktg"
import React, { ReactElement, useEffect } from "react"

type ComponentPropsOrFn<Data, Props> =
  | {
      componentProps?: Omit<Props, "entity">
      toComponentProps?: undefined
    }
  | {
      componentProps?: undefined
      toComponentProps?: (data: Data) => Omit<Props, "entity">
    }

type KtgResultCache<Data> = {
  readonly set: (data: Data) => void
  readonly get: () => Data | undefined
}

export default function WithKtgResult<Data, Props extends { data: Data }>(
  props: {
    useStream: () => NamedKtgResult<Data>
    component: React.FunctionComponent<Props>
    cache?: KtgResultCache<Data>
  } & ComponentPropsOrFn<Data, Props>
): ReactElement {
  const { useStream, component: Child, componentProps, toComponentProps, cache } = props
  const resultFromDb = useStream()
  useEffect(() => {
    if (!cache || !resultFromDb.data) {
      return
    }
    cache.set(resultFromDb.data)
  }, [resultFromDb.data])
  const cached = cache?.get()
  let data: Data
  if (isReady(resultFromDb)) {
    data = resultFromDb.data
  } else if (cached) {
    data = cached
  } else {
    return <span />
  }
  const childProps = componentProps || (toComponentProps && toComponentProps(data))
  return <Child {...({ ...childProps, data } as Props)} />
}
