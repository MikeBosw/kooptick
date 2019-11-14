import { UserInfo } from '../services/auth'
import { AuthState, defaultAuthState } from '../context/AuthContext'

export class AuthSpaghetti {
  private state: AuthState = defaultAuthState()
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

  getState(): AuthState {
    return this.state
  }

  clear() {
    this.state = defaultAuthState()
    this.onChange()
  }
}
