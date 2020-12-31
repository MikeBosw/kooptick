import { StreamClientsSubscription } from "../../../generated/graphql"
import Client, { ClientMeta } from "../../../entity/client"

export const clientFromKtg = (c: StreamClientsSubscription["client"][0]): Client => ({
  id: `${c.id}`,
  email: c.email,
  firstName: c.first_name,
  lastName: c.last_name,
  phoneNumber: c.phone_number,
  kind: "client",
  name: `${c.first_name} ${c.last_name}`,
  realtyCount:
    c.realtiesByCustomClientId_aggregate?.aggregate?.count ||
    c.realties_aggregate?.aggregate?.count ||
    0,
  meta: ClientMeta.create(),
})
