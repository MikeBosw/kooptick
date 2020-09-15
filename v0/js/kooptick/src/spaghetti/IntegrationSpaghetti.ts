import { Integration } from '../services/integrator'
import { defaultIntegrationState, IntegrationState } from '../context/IntegrationContext'

export class IntegrationSpaghetti {
  private state: IntegrationState = defaultIntegrationState()
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setIntegrations = this.setIntegrations.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
  }

  setIntegrations(integrations: Integration[]) {
    const newState = { integrationsLoaded: true, integrations: [...integrations] }
    if (JSON.stringify(newState) === JSON.stringify(this.state)) {
      return
    }
    console.log('integrations updated:', integrations)
    this.state = newState
    this.onChange()
  }

  getState() {
    return this.state
  }

  clear() {
    this.state = defaultIntegrationState()
    console.log('integrations updated:', [])
    this.onChange()
  }
}
