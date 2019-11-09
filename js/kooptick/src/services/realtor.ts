import gql from 'graphql-tag'
import { StreemResult, StreemSubscriber } from './streem'

const GET_REALTIES = gql`
  subscription($userId: Int!) {
    realties_realty(where: { user_id: { _eq: $userId } }) {
      address
      id
      name
    }
  }
`

export interface Realty {
  readonly id: number
  readonly address: string
  readonly name: string
}

type RealtiesData = { realties_realty: Realty[] }

export class Realtor implements StreemSubscriber<RealtiesData> {
  private readonly onRealties: (realties: Realty[]) => {}

  constructor(onRealties: (realties: Realty[]) => {}) {
    this.onRealties = onRealties
  }

  getQuery(userId: number) {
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
}
