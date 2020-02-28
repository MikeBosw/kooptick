import gql from 'graphql-tag'
import { StreemResult, StreemSubscriber } from './streem'
import { AsyncResult } from '../lib/result'
import { Fick, FickError } from './fick'

const GET_INTEGRATIONS = gql`
  subscription($userId: uuid!) {
    integrations_integration(where: { user_id: { _eq: $userId } }) {
      id
      created
      vendor
      last_imported
      last_status
      last_failed
      last_failure
    }
  }
`

export interface Integration {
  readonly id: string
  readonly created: string
  readonly user: string
  readonly vendor: string
  readonly last_imported?: string
  readonly last_status?: string
  readonly last_failed?: string
  readonly last_failure?: string
}

type IntegrationsData = { integrations_integration: Integration[] }

export class Integrator implements StreemSubscriber<IntegrationsData> {
  private readonly fick: Fick
  private readonly onIntegrations: (integrations: Integration[]) => {}

  constructor(fick: Fick, onIntegrations: (integrations: Integration[]) => {}) {
    this.onIntegrations = onIntegrations
    this.fick = fick
  }

  getQuery(userId: string) {
    return { query: GET_INTEGRATIONS, variables: { userId } }
  }

  onDisconnect() {
    this.onIntegrations([])
  }

  onUpdate(result: StreemResult<IntegrationsData>) {
    if (!result.data) {
      return
    }
    this.onIntegrations(result.data.integrations_integration)
  }

  getUniqueName(): string {
    return 'integrations'
  }

  async integrate(apiKey: string): AsyncResult<Integration, FickError> {
    return this.fick.httpPost('integrate', { apiKey })
  }
}
