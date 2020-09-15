import { Auth } from './auth'
import { Realtor } from './realtor'
import { Integrator } from './integrator'
import { Streem } from './streem'
import { Accountant } from './accountant'

/**
 * Global, stateless context for the entire app.
 */
export class Services {
  auth: Auth
  realtor: Realtor
  integrator: Integrator
  accountant: Accountant
  streem: Streem

  constructor(
    auth: Auth,
    realtor: Realtor,
    integrator: Integrator,
    accountant: Accountant,
    streem: Streem
  ) {
    this.auth = auth
    this.realtor = realtor
    this.integrator = integrator
    this.accountant = accountant
    this.streem = streem
  }

  init() {
    this.auth.init()
  }
}
