import { Entity, EntityMeta, entityMetaFactory } from "./entity"
import ActivityBase, { ActivityBaseMeta } from "./activity-base"
import Realty from "./realty"

/** An activity attached to a specific invoice. */
export default interface ActivityComposite
  extends Omit<ActivityBase, "kind" | "meta">,
    Entity<ActivityComposite> {
  readonly kind: "activityComposite"
  readonly id: string
  readonly invoiceActivityId: string
  readonly happenedTs: number
  readonly realty: Realty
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
    realty: { name: "Property", modifiable: true, contentType: "complex" },
    invoiceActivityId: { name: "invoice_activity.id", contentType: "text" },
  },
}))

export const toBase = (
  activity: ActivityComposite,
  meta: EntityMeta<ActivityBase>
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
