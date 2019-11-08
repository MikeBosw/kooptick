import { Streem } from './streem'
import { Auth } from './auth'

/**
 * Global, stateless context for the entire app.
 */
export class Services {
  hasura: Streem
  auth: Auth

  constructor(hasura: Streem, auth: Auth) {
    this.hasura = hasura
    this.auth = auth
  }

  init() {
    this.auth.init()
  }
}
