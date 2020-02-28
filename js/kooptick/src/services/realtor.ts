import gql from 'graphql-tag'
import { StreemResult, StreemSubscriber } from './streem'
import { Hoom, HoomError } from './hoom'
import { AsyncResult, Result } from '../lib/result'

const GET_REALTIES = gql`
  subscription($userId: uuid!) {
    realties_realty(where: { user_id: { _eq: $userId } }) {
      address
      id
      name
      last_booking_import
    }
  }
`

export interface RealtyStub {
  readonly address: string
  readonly name: string
  readonly last_booking_import?: string
}

export interface Realty extends RealtyStub {
  readonly id: string
}

export interface Booking {
  readonly id: string
  readonly start_at: string
  readonly end_at: string
  readonly revenue: number
  readonly cleaning_fee: number
  readonly status: string
  readonly import_blob_hostfully?: {
    readonly lead: {
      readonly status: string
    }
  }
}

type RealtiesData = { realties_realty: Realty[] }

export class Realtor implements StreemSubscriber<RealtiesData> {
  private readonly hoom: Hoom
  private readonly onRealties: (realties: Realty[]) => {}

  constructor(hoom: Hoom, onRealties: (realties: Realty[]) => {}) {
    this.onRealties = onRealties
    this.hoom = hoom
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

  getUniqueName(): string {
    return 'realties'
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
