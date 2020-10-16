import { missing, MissingEntity } from "../../entity/entity"
import Arrays from "../arrays"
import Client, { ClientMeta } from "../../entity/client"
import { KooptianClients } from "../data/client-ops"

Arrays.extend()

export const getClient = (data: KooptianClients, id: string): Client | MissingEntity<Client> => {
  return data.clients.find((c) => c?.id === id) || missing(ClientMeta)
}

export const getClients = (data: KooptianClients): ReadonlyArray<Client> => {
  return data.clients
}
