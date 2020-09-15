import { AuthState, defaultAuthState } from '../context/AuthContext'

export class AuthSpaghetti {
  private state: AuthState = defaultAuthState()
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setState = this.setState.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
  }

  setState(state: AuthState) {
    this.state = { ...state }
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
