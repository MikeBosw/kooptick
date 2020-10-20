import { Client as KtgClient } from "../../../generated/graphql"
import Client, { ClientMeta } from "../../../entity/client"
import { EntityMeta } from "../../../entity/entity"

export const clientFromKtg = (
  c: Pick<KtgClient, "id" | "email" | "first_name" | "last_name" | "phone_number">
): Client => ({
  id: `${c.id}`,
  email: c.email,
  firstName: c.first_name,
  lastName: c.last_name,
  phoneNumber: c.phone_number,
  kind: "client",
  name: `${c.first_name} ${c.last_name}`,
  meta: ClientMeta.create(),
})
