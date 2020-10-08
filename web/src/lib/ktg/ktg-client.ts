import { KooptianRealties } from "../data/realty-ops"
import { MissingEntity } from "../../entity/entity-type"
import Arrays from "../arrays"
import Client from "../../entity/client"

Arrays.extend()

export const getClient = (data: KooptianRealties, id: string): Client | MissingEntity => {
  return data.clients.map((c) => c.client).find((c) => c?.id === id) || "client"
}

export const getClients = (data: KooptianRealties): ReadonlyArray<Client> => {
  const clients: Client[] = []
  const clientIds = new Set<string>()
  data.clients
    .map((r) => r.client)
    .forEach((c) => {
      if (!c) {
        return
      }
      if (clientIds.has(c.id)) {
        return
      }
      clientIds.add(c.id)
      clients.push(c)
    })
  return clients
}
