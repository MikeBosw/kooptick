import { Activity as ActivityKtg } from "../../../generated/graphql"
import Activity, { ActivityMeta } from "../../../entity/activity"

type ActivityFromKtg = Pick<ActivityKtg, "id" | "name" | "cost_cents" | "details"> & {
  happened_ts: number
}

export const activityFromKtg = (b: ActivityFromKtg): Activity => {
  return {
    kind: "activity",
    meta: ActivityMeta.create(),
    id: b.id,
    name: b.name,
    happenedTs: b.happened_ts,
    costCents: b.cost_cents,
    details: b.details,
  }
}
