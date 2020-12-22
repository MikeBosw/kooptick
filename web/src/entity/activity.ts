import { Entity, entityMetaFactory } from "./entity"

export default interface Activity extends Entity<Activity> {
  readonly kind: "activity"
  readonly id: string
  readonly name: string
  readonly happenedTs: number
  readonly costCents: number
  readonly details: string
}

export const ActivityMeta = entityMetaFactory<Activity>(() => ({
  sort: ["happenedTs"],
  kind: "activity",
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
