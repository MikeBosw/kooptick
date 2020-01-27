import React from 'react'
import { Integration } from '../services/integrator'

export type IntegrationState = {
  readonly integrations: ReadonlyArray<Integration>
  readonly loaded: boolean
}

export const defaultIntegrationState: () => IntegrationState = () => ({
  integrations: [],
  loaded: false
})

export const IntegrationContext: React.Context<IntegrationState> = React.createContext(
  defaultIntegrationState()
)
export const IntegrationProvider = IntegrationContext.Provider
export const IntegrationConsumer = IntegrationContext.Consumer
