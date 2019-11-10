import { Streem } from './streem'
import { Auth } from './auth'
import { Realtor } from './realtor'

/**
 * Global, stateless context for the entire app.
 */
export class Services {
  auth: Auth
  realtor: Realtor

  constructor(auth: Auth, realtor: Realtor) {
    this.auth = auth
    this.realtor = realtor
  }

  init() {
    this.auth.init()
  }
}
