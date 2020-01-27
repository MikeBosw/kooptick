import { Auth } from './auth'
import { Realtor } from './realtor'
import { Integrator } from './integrator'

/**
 * Global, stateless context for the entire app.
 */
export class Services {
  auth: Auth
  realtor: Realtor
  integrator: Integrator

  constructor(auth: Auth, realtor: Realtor, integrator: Integrator) {
    this.auth = auth
    this.realtor = realtor
    this.integrator = integrator
  }

  init() {
    this.auth.init()
  }
}
