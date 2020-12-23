import { Entity, entityMetaFactory } from "./entity"
import Activity from "./activity"

export default interface ActivityComposite
  extends Omit<Activity, "kind" | "meta">,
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
    name: { name: "Name", modifiable: true },
    happenedTs: { name: "Date", order: "desc", modifiable: true, contentType: "timestamp" },
    costCents: { name: "Client Owes", modifiable: true, contentType: "cents" },
    details: { name: "Details", modifiable: true },
  },
}))
