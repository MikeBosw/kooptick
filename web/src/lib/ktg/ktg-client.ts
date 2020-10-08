import { MissingEntity } from "../../entity/entity-type"
import Arrays from "../arrays"
import Client from "../../entity/client"
import { KooptianClients } from "../data/client-ops"

Arrays.extend()

export const getClient = (data: KooptianClients, id: string): Client | MissingEntity => {
  return data.clients.find((c) => c?.id === id) || "client"
}

export const getClients = (data: KooptianClients): ReadonlyArray<Client> => {
  return data.clients
}
