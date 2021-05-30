import { Activity as ActivityKtg, RealtyRevision } from "../../../generated/graphql"
import ActivityComposite, { ActivityCompositeMeta } from "../../../entity/activity-composite"
import ActivityBase, { ActivityBaseMeta } from "../../../entity/activity-base"
import { realtyFromKtg } from "./realty-transform"

export type ActivityFromKtg = Pick<ActivityKtg, "id" | "name" | "cost_cents" | "details">

type ActivityCompositeFromKtg = Pick<
  ActivityKtg,
  "id" | "name" | "cost_cents" | "details" | "realty"
> & {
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

export const activityCompositeFromKtg = (
  invoiceActivityId: string,
  a: ActivityCompositeFromKtg,
  r: Pick<
    RealtyRevision,
    "address" | "name" | "time_zone_id" | "id" | "revision" | "cleaningFeeCents" | "archived"
  >
): ActivityComposite => {
  return {
    kind: "activityComposite",
    meta: ActivityCompositeMeta.create(),
    id: a.id,
    name: a.name,
    happenedTs: a.happened_ts,
    costCents: a.cost_cents,
    details: a.details,
    realty: realtyFromKtg(r),
    invoiceActivityId,
  }
}
