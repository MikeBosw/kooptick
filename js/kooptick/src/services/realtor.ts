import gql from 'graphql-tag'
import { StreemResult, StreemSubscriber } from './streem'
import { Hoom } from './hoom'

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

  async create(realties: RealtyStub[], userId: string) {
    const realtiesWithUser = realties.map((stub: RealtyStub) => ({
      name: stub.name,
      address: stub.address,
      user: this.hoom.resourceUrl('users', userId)
    }))
    return this.hoom.httpPost('realties', realtiesWithUser)
  }
}
