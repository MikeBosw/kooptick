import React, { ReactElement } from "react"
import { asEntity, Entity, EntityMeta, MapToEntity } from "../../entity/entity"
import { KtgResult } from "../../lib/ktg/ktg"

type ComponentPropsOrFn<Data, Props> =
  | {
      componentProps?: Omit<Props, "entity">
      toComponentProps?: undefined
    }
  | {
      componentProps?: undefined
      toComponentProps?: (data: Data) => Omit<Props, "entity">
    }

export default function WithEntity<T extends Entity<T>, Data, Props extends { entity: T }>(
  props: {
    meta: EntityMeta<T>
    useStream: () => KtgResult<Data>
    getEntity: MapToEntity<T, Data>
    component: React.FunctionComponent<Props>
  } & ComponentPropsOrFn<Data, Props>
): ReactElement {
  const { useStream, getEntity, component: Child, componentProps, toComponentProps } = props
  const { data, loading } = useStream()
  const entity = !loading && data && asEntity(getEntity(data))
  if (!entity || !data) {
    return <span />
  }
  const childProps = componentProps || (toComponentProps && toComponentProps(data))
  return <Child {...({ ...childProps, entity } as Props)} />
}
