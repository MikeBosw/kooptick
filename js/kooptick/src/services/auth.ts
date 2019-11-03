import { Hoom } from './hoom'

const localStorage = window.localStorage
const fetch = window.fetch

export interface UserInfo {
  readonly email: string
  readonly first_name: string
  readonly gender: string
  readonly last_name: string
  readonly phone_number: string
  readonly username: string
}

export class AuthError extends Error {
  readonly json?: any

  constructor(message: string, json: any) {
    super(message)
    this.json = json
  }
}

export class Auth {
  private readonly onAuth: (userInfo: UserInfo) => void
  private readonly onSignOut: () => void

  constructor(hoom: Hoom, onAuth: (userInfo: UserInfo) => void, onSignOut: () => void) {
    this.onAuth = onAuth
    this.onSignOut = onSignOut
  }

  async signUp(email: string, password: string): Promise<UserInfo> {
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/users/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username: email, password })
    })
    if (reply.status >= 400) {
      throw await Auth.getError(reply)
    }
    const json = await reply.json()
    const token = json.token
    delete json.token
    const user = json
    localStorage.setItem('userInfo', JSON.stringify(user))
    localStorage.setItem('token', token)
    this.onAuth(user)
    return user
  }

  private static async getError(reply: Response): Promise<AuthError> {
    let message: string, json: any
    try {
      json = await reply.json()
      message = 'HTTP error ' + reply.status
    } catch (_) {
      try {
        message = await reply.text()
      } catch (error) {
        // we can't even fetch what the error message was?
        console.log(error)
        message = 'An error occurred. Please contact help@kooptick.com.'
      }
    }
    return new AuthError(message, json)
  }

  async signIn(email: string, password: string): Promise<UserInfo> {
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/token-auth/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username: email, password })
    })
    if (reply.status >= 400) {
      throw await Auth.getError(reply)
    }
    const json = await reply.json()
    localStorage.setItem('userInfo', JSON.stringify(json.user))
    localStorage.setItem('token', json.token)
    this.onAuth(json.user)
    return json.user
  }

  async signInJwt(): Promise<UserInfo> {
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/users/current`, {
      headers: {
        Authorization: `JWT ${localStorage.getItem('token')}`
      }
    })
    if (reply.status >= 400) {
      throw await Auth.getError(reply)
    }
    const json = await reply.json()
    localStorage.setItem('userInfo', JSON.stringify(json.user))
    this.onAuth(json.user)
    return json.user
  }

  async signOut(): Promise<void> {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    this.onSignOut()
  }

  init() {
    const userInfoStr = localStorage.getItem('userInfo')
    if (!userInfoStr) {
      return
    }
    this.onAuth(JSON.parse(userInfoStr))
  }
}
