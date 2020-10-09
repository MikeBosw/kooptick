import { Entity, EntityMeta } from "./entity"

export default interface Invoice extends Entity<Invoice> {
  readonly kind: "invoice"
  readonly id: string
  readonly archived: boolean
  readonly name: string
}

export const InvoiceMeta: EntityMeta<Invoice> = {
  name: { name: "Name" },
  archived: { name: "Archived" },
}
