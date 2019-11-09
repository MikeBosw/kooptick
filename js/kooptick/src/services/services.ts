import { Streem } from './streem'
import { Auth } from './auth'

/**
 * Global, stateless context for the entire app.
 */
export class Services {
  streem: Streem
  auth: Auth

  constructor(streem: Streem, auth: Auth) {
    this.streem = streem
    this.auth = auth
  }

  init() {
    this.auth.init()
  }
}
