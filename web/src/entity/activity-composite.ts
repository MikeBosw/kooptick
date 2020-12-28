import { Entity, EntityMeta, entityMetaFactory } from "./entity"
import ActivityBase, { ActivityBaseMeta } from "./activity-base"

export default interface ActivityComposite
  extends Omit<ActivityBase, "kind" | "meta">,
    Entity<ActivityComposite> {
  readonly kind: "activityComposite"
  readonly id: string
  readonly name: string
  readonly costCents: number
  readonly details: string
  readonly happenedTs: number
}

export const ActivityCompositeMeta = entityMetaFactory<ActivityComposite>(() => ({
  sort: ["happenedTs"],
  kind: "activityComposite",
  words: {
    singular: "activity",
    plural: "activities",
  },
  fields: {
    name: { name: "Description", modifiable: true, suggestedValue: "New Line Item" },
    happenedTs: { name: "Date", order: "desc", modifiable: true, contentType: "timestamp" },
    costCents: { name: "Client Owes", modifiable: true, contentType: "cents" },
    details: { name: "Details", modifiable: true },
  },
}))

export const toBase = (
  activity: ActivityComposite,
  meta?: EntityMeta<ActivityBase>
): ActivityBase => {
  const { id, costCents, details, name } = activity
  return {
    kind: "activityBase",
    meta: meta || ActivityBaseMeta.create(),
    id,
    costCents,
    details,
    name,
  }
}
