import { RealtyMeta } from "../../entity/realty"
import { entityMetaFactory, meta } from "../../entity/entity"

const RealtyRenderMeta = entityMetaFactory(() => RealtyMeta.builder().build())

export default RealtyRenderMeta
