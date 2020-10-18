import React, { ReactElement } from "react"
import { asEntity, Entity, EntityMeta, MapToEntity } from "../../entity/entity"
import { KtgResult } from "../../lib/ktg/ktg"

export default function WithEntity<T extends Entity<T>, Data, Props extends { entity: T }>(props: {
  meta: EntityMeta<T>
  useStream: () => KtgResult<Data>
  getEntity: MapToEntity<T, Data>
  component: React.FunctionComponent<Props>
  componentProps?: Omit<Props, "entity">
}): ReactElement {
  const { useStream, getEntity, component: Child, componentProps } = props
  const { data, loading } = useStream()
  const entity = !loading && data && asEntity(getEntity(data))
  if (!entity) {
    return <span />
  }
  return <Child {...({ ...componentProps, entity } as Props)} />
}
