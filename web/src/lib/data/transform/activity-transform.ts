import { Activity as ActivityKtg } from "../../../generated/graphql"
import ActivityComposite, { ActivityCompositeMeta } from "../../../entity/activity-composite"
import ActivityBase, { ActivityBaseMeta } from "../../../entity/activity-base"

export type ActivityFromKtg = Pick<ActivityKtg, "id" | "name" | "cost_cents" | "details">

type ActivityCompositeFromKtg = Pick<ActivityKtg, "id" | "name" | "cost_cents" | "details"> & {
  happened_ts: number
}

export const activityTemplateFromKtg = (b: ActivityFromKtg): ActivityBase => {
  return {
    kind: "activityBase",
    meta: ActivityBaseMeta.create(),
    id: b.id,
    name: b.name,
    costCents: b.cost_cents,
    details: b.details,
  }
}

export const activityCompositeFromKtg = (b: ActivityCompositeFromKtg): ActivityComposite => {
  return {
    kind: "activityComposite",
    meta: ActivityCompositeMeta.create(),
    id: b.id,
    name: b.name,
    happenedTs: b.happened_ts,
    costCents: b.cost_cents,
    details: b.details,
  }
}
