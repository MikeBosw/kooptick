import { entityMetaFactory } from "../../entity/entity"
import { ActivityCompositeMeta } from "../../entity/activity-composite"

const ActivityCompositeRenderMeta = entityMetaFactory(() => ActivityCompositeMeta.builder().build())

export default ActivityCompositeRenderMeta
