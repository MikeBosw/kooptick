import { ClientMeta } from "../../entity/client"
import { entityMetaFactory } from "../../entity/entity"

const ClientRenderMeta = entityMetaFactory(() => ClientMeta.builder().build())

export default ClientRenderMeta
