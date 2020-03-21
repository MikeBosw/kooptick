import { IntegrationState } from '../context/IntegrationContext'
import { RealtyState } from '../context/RealtyContext'

export const isUserBrandNew = (integrationState: IntegrationState, realtyState: RealtyState) => {
  if (!integrationState.integrationsLoaded || !realtyState.realtiesLoaded) {
    return false
  }
  if (integrationState.integrations.length === 0) {
    return true
  }
  const integration = integrationState.integrations[0]
  if (integration.last_imported) {
    return false
  }
  const lastIntegrationUpdate = integration.created
  const unimported = realtyState.realties.filter(r => {
    return !(r.last_booking_import && r.last_booking_import > lastIntegrationUpdate)
  }).length
  return unimported > 0
}
