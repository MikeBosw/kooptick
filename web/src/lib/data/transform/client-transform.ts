import { Client as ClientKtg } from "../../../generated/graphql"
import Client, { ClientMeta } from "../../../entity/client"

export const clientFromKtg = (
  c: Pick<ClientKtg, "email" | "first_name" | "id" | "last_name" | "phone_number" | "prefs">,
  realtyCount: number
): Client => ({
  id: `${c.id}`,
  email: c.email,
  firstName: c.first_name,
  lastName: c.last_name,
  phoneNumber: c.phone_number,
  kind: "client",
  name: `${c.first_name} ${c.last_name}`,
  realtyCount,
  meta: ClientMeta.create(),
})
