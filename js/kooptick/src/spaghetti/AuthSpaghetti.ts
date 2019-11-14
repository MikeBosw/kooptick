import { UserInfo } from '../services/auth'
import { AuthState, defaultAuthState } from '../state/AuthState'

export class AuthSpaghetti {
  // TODO: make this a getter
  state: AuthState = defaultAuthState()
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setAuthenticatedUser = this.setAuthenticatedUser.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
  }

  setAuthenticatedUser(userInfo: UserInfo) {
    this.state = { userInfo, userStatus: 'authenticated' }
    this.onChange()
  }

  clear() {
    this.state = defaultAuthState()
    this.onChange()
  }
}
