import { Entity, entityMetaFactory } from "./entity"

export default interface Client extends Entity<Client> {
  readonly kind: "client"
  readonly id: string
  readonly firstName: string
  readonly lastName: string
  readonly phoneNumber: string
  readonly email: string
  readonly vendorManagementRate?: number
  readonly revision?: number
  readonly disabledByVendor: boolean
  readonly ignored: boolean
}

export const ClientMeta = entityMetaFactory<Client>(() => ({
  sort: ["lastName", "firstName"],
  kind: "client",
  words: {
    singular: "client",
    plural: "clients",
  },
  fields: {
    revision: { name: "Revision", contentType: "numeric" },
    name: { name: "Name" },
    phoneNumber: { name: "Phone" },
    firstName: { name: "First" },
    lastName: { name: "Last" },
    email: { name: "Email" },
    vendorManagementRate: {
      name: "Management Rate",
      contentType: "numeric",
      modifiable: true,
      contentFormat: "percentage",
    },
    disabledByVendor: {
      name: "Disabled",
      comment: "Disabled on the vendor side, not the Kooptick side.",
    },
    ignored: {
      name: "Ignored",
      comment: "Disregarded explicitly by the Kooptian.",
      modifiable: true,
      contentType: "boolean",
    },
  },
}))
