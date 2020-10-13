import React, { ReactElement } from "react"
import { Entity, isEntity, MapToEntity } from "../../entity/entity"
import { KtgResult } from "../../lib/ktg/ktg"

export default function WithEntity<T extends Entity<T>, Data>({
  useStream,
  getEntity,
  component: Child,
}: {
  useStream: () => KtgResult<Data>
  getEntity: MapToEntity<T, Data>
  component: React.FunctionComponent<{ entity: T }>
}): ReactElement {
  const { data, loading } = useStream()
  const entity = data && isEntity(getEntity(data))
  if (!entity) {
    return <span />
  }
  return <Child entity={entity} />
}
