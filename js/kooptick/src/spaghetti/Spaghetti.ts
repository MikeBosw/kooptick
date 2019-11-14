import { AuthSpaghetti } from './AuthSpaghetti'
import { RealtySpaghetti } from './RealtySpaghetti'
import { UserInfo } from '../services/auth'
import { Realty } from '../services/realtor'
import { AuthState } from '../context/AuthContext'
import { RealtyState } from '../context/RealtyContext'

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
  private readonly authSpaghetti: AuthSpaghetti
  private readonly realtySpaghetti: RealtySpaghetti
  private readonly onChange: (spaghetti: Spaghetti) => void

  constructor(
    onChange: (spaghetti: Spaghetti) => void,
    authSpaghetti?: AuthSpaghetti,
    realtySpaghetti?: RealtySpaghetti
  ) {
    this.clone = this.clone.bind(this)
    const childOnChange = () => {
      onChange(this.clone())
    }
    this.authSpaghetti = authSpaghetti || new AuthSpaghetti(childOnChange)
    this.realtySpaghetti = realtySpaghetti || new RealtySpaghetti(childOnChange)
  }

  private clone(): Spaghetti {
    return new Spaghetti(this.onChange, this.authSpaghetti, this.realtySpaghetti)
  }

  setRealties(realties: Realty[]) {
    this.realtySpaghetti.setRealties(realties)
  }

  onSignOut() {
    this.realtySpaghetti.clear()
    this.authSpaghetti.clear()
  }

  onAuth(userInfo: UserInfo) {
    this.authSpaghetti.setAuthenticatedUser(userInfo)
  }

  getAuth(): AuthState {
    return this.authSpaghetti.getState()
  }

  getRealty(): RealtyState {
    return this.realtySpaghetti.getState()
  }
}
