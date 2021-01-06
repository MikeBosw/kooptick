import { ClientMeta } from "../../entity/client"
import { entityMetaFactory } from "../../entity/entity"

const ClientRenderMeta = entityMetaFactory(() =>
  ClientMeta.builder()
    .withRender("vendorManagementRate", (value) => {
      throw new Error("non-renderable")
    })
    .build()
)

export default ClientRenderMeta
