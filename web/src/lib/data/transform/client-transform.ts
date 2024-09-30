import { ClientRevision as ClientKtg } from "../../../generated/graphql"
import Client, { ClientMeta } from "../../../entity/client"

export const clientFromKtg = (
  c: Pick<
    ClientKtg,
    | "email"
    | "first_name"
    | "id"
    | "last_name"
    | "phone_number"
    | "prefs"
    | "management_rate"
    | "disabled_by_vendor"
    | "ignored"
  > & { revision: number | undefined }
): Client => {
  return {
    id: `${c.id}`,
    email: c.email,
    firstName: c.first_name,
    lastName: c.last_name,
    phoneNumber: c.phone_number,
    vendorManagementRate: c.management_rate,
    kind: "client",
    name: `${c.first_name} ${c.last_name}`,
    meta: ClientMeta.create(),
    revision: c.revision,
    disabledByVendor: c.disabled_by_vendor,
    ignored: c.ignored,
  }
}
