import { Activity as ActivityKtg } from "../../../generated/graphql"
import ActivityComposite, { ActivityMeta } from "../../../entity/activity-composite"

type ActivityFromKtg = Pick<ActivityKtg, "id" | "name" | "cost_cents" | "details"> & {
  happened_ts: number
}

export const activityFromKtg = (b: ActivityFromKtg): ActivityComposite => {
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
