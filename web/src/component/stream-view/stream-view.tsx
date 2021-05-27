import { isReady, NamedKtgResult } from "../../lib/ktg/ktg"
import React, { ReactElement, useEffect, useState } from "react"

type ComponentPropsOrFn<Data, Props> =
  | {
      componentProps?: Omit<Props, "entity">
      toComponentProps?: undefined
    }
  | {
      componentProps?: undefined
      toComponentProps?: (data: Data) => Omit<Props, "entity">
    }

/**
 * @param props the "indelible" parameter aims to work around a bug that I haven't resolved yet.
 *    Sometimes the result of a stream goes from present to absent to present again. When indelible
 *    is true, the last value will be cached - and will be used - if the current value is absent.
 */
export default function WithKtgResult<Data, Props extends { data: Data }>(
  props: {
    useStream: () => NamedKtgResult<Data>
    component: React.FunctionComponent<Props>
    // if the anti-flicker measure I took in useStream doesn't introduce its own bugs, we can drop
    // this parameter.
    indelible?: boolean
  } & ComponentPropsOrFn<Data, Props>
): ReactElement {
  const [cached, setCached] = useState<Data | undefined>()
  const { useStream, component: Child, componentProps, toComponentProps, indelible } = props
  const resultFromDb = useStream()
  useEffect(() => {
    if (!indelible || !resultFromDb.data) {
      return
    }
    setCached(resultFromDb.data)
  }, [resultFromDb.data])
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
