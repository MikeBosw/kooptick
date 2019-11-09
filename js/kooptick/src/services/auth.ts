import { Hoom } from './hoom'
import fetch from 'isomorphic-fetch'

const REFRESH_FUDGE = 0.9

const localStorage = window.localStorage

const atob = window.atob

const parseJwt = (token: string) => {
  const base64Url = token.split('.')[1]
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
      })
      .join('')
  )

  return JSON.parse(jsonPayload)
}

let silentRefresher: NodeJS.Timeout | null = null

const ACCESS_TOKEN = 'access_token'
const REFRESH_TOKEN = 'refresh_token'

export interface UserInfo {
  readonly id: number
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
  private readonly onAuth: (userInfo: UserInfo, accessToken: string) => void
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
    this.processJwt(json.token)
    const user = { ...json }
    delete user.token
    localStorage.setItem('userInfo', JSON.stringify(user))
    this.onAuth(user, json.token.access)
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
    const tokenReply = await fetch(`${process.env.GATSBY_HOOM_URL}/token/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username: email, password })
    })
    if (tokenReply.status >= 400) {
      throw await Auth.getError(tokenReply)
    }
    const token = await tokenReply.json()
    this.processJwt(token)

    return this.fetchUserInfo()
  }

  private processJwt(token: { access: string; refresh: string }) {
    localStorage.setItem(ACCESS_TOKEN, token.access)
    localStorage.setItem(REFRESH_TOKEN, token.refresh)
    if (!silentRefresher) {
      const expiry = parseJwt(token.access).exp * 1000
      const refreshInterval = Math.round((expiry - new Date().getTime()) * REFRESH_FUDGE)
      console.log(`setting JWT refresh interval to ${refreshInterval} ms`)
      silentRefresher = setInterval(() => {
        Auth.refreshAccessToken()
          .then()
          .catch(() => {
            console.log('user session expired; signing out')
            this.signOut().then()
          })
      }, refreshInterval)
    }
  }

  private static async refreshAccessToken(): Promise<string> {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN)
    if (!refreshToken) {
      throw new AuthError('no token available for JWT refresh', {})
    }
    console.log('refreshing JWT')
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/token/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ refresh: refreshToken })
    })
    if (reply.status >= 400) {
      throw await Auth.getError(reply)
    }
    const json = await reply.json()
    localStorage.setItem(ACCESS_TOKEN, json.access)
    return json.access
  }

  async signInJwt(): Promise<UserInfo> {
    const refresh = localStorage.getItem(REFRESH_TOKEN)
    if (!refresh) {
      throw new Error('no refresh token; cannot sign in using JWT')
    }
    const accessToken = await Auth.refreshAccessToken()
    this.processJwt({ access: accessToken, refresh: refresh })
    return this.fetchUserInfo()
  }

  private async fetchUserInfo() {
    console.log('fetching user info')
    const accessToken = localStorage.getItem(ACCESS_TOKEN)
    if (!accessToken) {
      throw new Error('cannot fetch user info without an access token')
    }
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/users/current/`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    })
    if (reply.status >= 400) {
      throw await Auth.getError(reply)
    }
    const json = await reply.json()
    localStorage.setItem('userInfo', JSON.stringify(json))
    this.onAuth(json, accessToken)
    return json
  }

  async signOut(): Promise<void> {
    localStorage.removeItem(ACCESS_TOKEN)
    localStorage.removeItem(REFRESH_TOKEN)
    localStorage.removeItem('userInfo')
    this.onSignOut()
  }

  init() {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN)
    if (!refreshToken) {
      return
    }
    this.signInJwt().catch(() => {
      this.signOut().then()
    })
  }
}
