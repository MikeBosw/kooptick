import { Entity, EntityMeta } from "./entity"

export default interface Activity extends Entity<Activity> {
  readonly kind: "activity"
  readonly id: string
  readonly name: string
  readonly happenedTs: number
  readonly costCents: number
  readonly details: string
}

export const ActivityMeta: EntityMeta<Activity> = {
  kind: "activity",
  words: {
    plural: "activities",
  },
  fields: {
    name: { name: "Name" },
    happenedTs: { name: "Date" },
    costCents: { name: "Cost" },
    details: { name: "Details" },
  },
}
