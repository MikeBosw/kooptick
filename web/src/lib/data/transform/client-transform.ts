import { Client as ClientKtg } from "../../../generated/graphql"
import Client, { ClientMeta } from "../../../entity/client"

export const clientFromKtg = (
  c: Pick<
    ClientKtg,
    "email" | "first_name" | "id" | "last_name" | "phone_number" | "prefs" | "management_rate"
  > & { hostfully_client?: { blob: { commissionRate: number } } | null }
): Client => {
  const rateFromKooptian = c.management_rate
  const hostfullyCommissionRate = c.hostfully_client?.blob.commissionRate
  let managementRate: number | undefined
  if (rateFromKooptian !== undefined && rateFromKooptian !== null) {
    managementRate = rateFromKooptian
  } else if (hostfullyCommissionRate !== undefined && hostfullyCommissionRate !== null) {
    managementRate = (100 - hostfullyCommissionRate) / 100
  }
  return {
    id: `${c.id}`,
    email: c.email,
    firstName: c.first_name,
    lastName: c.last_name,
    phoneNumber: c.phone_number,
    managementRate,
    kind: "client",
    name: `${c.first_name} ${c.last_name}`,
    meta: ClientMeta.create(),
  }
}
