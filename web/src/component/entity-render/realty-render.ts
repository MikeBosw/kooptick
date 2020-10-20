import { RealtyMeta } from "../../entity/realty"
import { entityMetaFactory } from "../../entity/entity"

const RealtyRenderMeta = entityMetaFactory(() => RealtyMeta.builder().build())

export default RealtyRenderMeta
