import { entityMetaFactory } from "../../entity/entity"
import { ActivityMeta } from "../../entity/activity-composite"

const ActivityRenderMeta = entityMetaFactory(() => ActivityMeta.builder().build())

export default ActivityRenderMeta
