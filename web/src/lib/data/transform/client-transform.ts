import { Client as ClientKtg } from "../../../generated/graphql"
import Client, { ClientMeta } from "../../../entity/client"
import { ifExists } from "../../nulls"

export const clientFromKtg = (
  c: Pick<ClientKtg, "email" | "first_name" | "id" | "last_name" | "phone_number" | "prefs"> & {
    hostfully_client?: { blob: { commissionRate: number } } | null
  }
): Client => {
  const hostfullyCommissionRate = c.hostfully_client?.blob.commissionRate
  const vendorManagementRate = ifExists(hostfullyCommissionRate, (v) => (100 - v) / 100)
  return {
    id: `${c.id}`,
    email: c.email,
    firstName: c.first_name,
    lastName: c.last_name,
    phoneNumber: c.phone_number,
    vendorManagementRate,
    kind: "client",
    name: `${c.first_name} ${c.last_name}`,
    meta: ClientMeta.create(),
  }
}
