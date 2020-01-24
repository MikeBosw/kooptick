import gql from 'graphql-tag'
import { StreemResult, StreemSubscriber } from './streem'
import { Hoom, HoomError } from './hoom'
import { AsyncResult, Result } from '../lib/result'
import {Fick, FickError} from "./fick";

const GET_REALTIES = gql`
  subscription($userId: uuid!) {
    realties_realty(where: { user_id: { _eq: $userId } }) {
      address
      id
      name
    }
  }
`

export interface RealtyStub {
  readonly address: string
  readonly name: string
}

export interface Realty extends RealtyStub {
  readonly id: string
}

export interface HostfullyIntegration {
  readonly id: string
  readonly created: string,
  readonly user: string,
  readonly vendor: string,
  readonly credentials: any,
  readonly last_imported?: string,
  readonly last_import_blob?: any,
  readonly last_failed?: string,
  readonly last_failure?: string,
}

type RealtiesData = { realties_realty: Realty[] }

export class Realtor implements StreemSubscriber<RealtiesData> {
  private readonly hoom: Hoom
  private readonly fick: Fick
  private readonly onRealties: (realties: Realty[]) => {}

  constructor(hoom: Hoom, fick: Fick, onRealties: (realties: Realty[]) => {}) {
    this.onRealties = onRealties
    this.hoom = hoom
    this.fick = fick
  }

  getQuery(userId: string) {
    return { query: GET_REALTIES, variables: { userId } }
  }

  onDisconnect() {
    this.onRealties([])
  }

  onUpdate(result: StreemResult<RealtiesData>) {
    if (!result.data) {
      return
    }
    this.onRealties(result.data.realties_realty)
  }

  async integrate(apiKey: string): AsyncResult<HostfullyIntegration, FickError> {
    return await this.fick.httpPost('integrate', {apiKey})
  }

  async create(realties: RealtyStub[], userId: string): AsyncResult<Array<Realty>, HoomError> {
    const realtiesWithUser = realties.map((stub: RealtyStub) => ({
      name: stub.name,
      address: stub.address,
      user: userId
    }))
    const result: Result<Array<RealtyStub & { url: string }>, HoomError> = await this.hoom.httpPost(
      'realties',
      realtiesWithUser
    )
    const idFromUrl = (url: string) =>
      url.substring(url.substring(0, url.length - 1).lastIndexOf('/'), url.length - 1)
    return result.map(realtiesWithoutUser =>
      realtiesWithoutUser.map(stub => ({
        name: stub.name,
        address: stub.address,
        id: idFromUrl(stub.url)
      }))
    )
  }
}
