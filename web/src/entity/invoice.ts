import { Entity, EntityMeta } from "./entity"

export default interface Invoice {
  readonly id: string
  readonly archived: boolean
  readonly name: string
}
