import { ClientMeta } from "../../entity/client"
import { entityMetaFactory } from "../../entity/entity"

const ClientRenderMeta = entityMetaFactory(() =>
  ClientMeta.builder()
    .withRender("managementRate", (value) =>
      value === undefined ? "" : `${Math.round(value * 10000) / 100}`
    )
    .build()
)

export default ClientRenderMeta
