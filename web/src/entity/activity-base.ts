import { Entity, entityMetaFactory } from "./entity"

export default interface ActivityBase extends Entity<ActivityBase> {
  readonly kind: "activityBase"
  readonly id: string
  readonly name: string
  readonly costCents: number
  readonly details: string
}

export const ActivityBaseMeta = entityMetaFactory<ActivityBase>(() => ({
  sort: ["name"],
  kind: "activityBase",
  words: {
    singular: "activity",
    plural: "activities",
  },
  fields: {
    name: { name: "Name", modifiable: true, suggestedValue: "New Line Item" },
    costCents: { name: "Client Owes", modifiable: true, contentType: "cents" },
    details: { name: "Details", modifiable: true },
  },
}))
