import { AuthState } from './AuthState'
import { RealtyState } from './RealtyState'
import { UserInfo } from '../services/auth'

/**
 * Global, stateful context for the entire app.
 *
 * So named because it's the component that puts us most at risk of spaghetti code.
 *
 * I wrote this before learning about React hooks.
 */
export class Spaghetti {
  /**
   * For future reference... here is important context without which Spaghetti won't make sense.
   * We're using React's context feature to update the entire component tree every time anything in
   * this class changes. The way React's context feature detects changes is very simply: it checks
   * whether the previous value is the same exact object in memory as the current one. If we want to
   * force an update, then, we must give React a new instance of Spaghetti every time Spaghetti
   * changes.
   */
  private readonly authState: AuthState
  readonly realtyState: RealtyState
  private readonly onChange: (spaghetti: Spaghetti) => void

  constructor(
    onChange: (spaghetti: Spaghetti) => void,
    authState?: AuthState,
    realtyState?: RealtyState
  ) {
    this.clone = this.clone.bind(this)
    const childOnChange = () => {
      onChange(this.clone())
    }
    this.authState = authState || new AuthState(childOnChange)
    this.realtyState = realtyState || new RealtyState(childOnChange)
  }

  private clone(): Spaghetti {
    return new Spaghetti(this.onChange, this.authState, this.realtyState)
  }

  signedIn() {
    return !!this.authState.userInfo
  }

  userInfo() {
    return this.authState.userInfo
  }

  onSignOut() {
    this.realtyState.clear()
    this.authState.clear()
  }

  onAuth(userInfo: UserInfo) {
    this.authState.setUser(userInfo)
  }

  realties() {
    return [...this.realtyState.realties]
  }
}
