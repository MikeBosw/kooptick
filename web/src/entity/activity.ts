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
    name: { name: "Name" },
    happenedTs: { name: "Date", order: "desc" },
    costCents: { name: "Cost" },
    details: { name: "Details" },
  },
}))
