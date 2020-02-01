import { Auth } from './auth'
import { Realtor } from './realtor'
import { Integrator } from './integrator'
import { Streem } from './streem'

/**
 * Global, stateless context for the entire app.
 */
export class Services {
  auth: Auth
  realtor: Realtor
  integrator: Integrator
  streem: Streem

  constructor(auth: Auth, realtor: Realtor, integrator: Integrator, streem: Streem) {
    this.auth = auth
    this.realtor = realtor
    this.integrator = integrator
    this.streem = streem
  }

  init() {
    this.auth.init()
  }
}
