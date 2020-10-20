import { Activity as ActivityKtg } from "../../../generated/graphql"
import Activity, { ActivityMeta } from "../../../entity/activity"
import { EntityMeta } from "../../../entity/entity"

type ActivityFromKtg = Pick<ActivityKtg, "id" | "name" | "cost_cents" | "happened_ts" | "details">

export const activityFromKtg = (b: ActivityFromKtg, meta: EntityMeta<Activity>): Activity => {
  return {
    kind: "activity",
    meta,
    id: b.id,
    name: b.name,
    happenedTs: b.happened_ts,
    costCents: b.cost_cents,
    details: b.details,
  }
}
