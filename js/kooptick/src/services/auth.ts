import { Hoom, HoomError } from './hoom'

// TODO: rewrite Auth to use Hoom for HTTP requests instead of using fetch directly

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

type OnAuth = (userInfo: UserInfo, accessToken: string) => void

export class Auth {
  private readonly hoom: Hoom
  private readonly onAuth: OnAuth
  private readonly onSignOut: () => void
  private user?: UserInfo

  constructor(hoom: Hoom, onAuth: OnAuth, onSignOut: () => void) {
    this.onAuth = (userInfo, token) => {
      this.user = userInfo
      onAuth(userInfo, token)
    }
    this.onSignOut = () => {
      this.user = undefined
      onSignOut()
    }
    this.hoom = hoom
  }

  async signUp(email: string, password: string): Promise<UserInfo> {
    const result = await this.hoom.httpPostPublic(`/users`, { username: email, password })
    this.processJwt(result.token)
    const user = { ...result }
    delete user.token
    this.onAuth(user, result.token.access)
    return user
  }

  async signIn(email: string, password: string): Promise<UserInfo> {
    const token = await this.hoom.httpPostPublic(`/token`, { username: email, password })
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
        this.refreshAccessToken()
          .then()
          .catch(() => {
            console.log('user session expired; signing out')
            this.signOut().then()
          })
      }, refreshInterval)
    }
  }

  private async refreshAccessToken(): Promise<string> {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN)
    if (!refreshToken) {
      throw new HoomError('no token available for JWT refresh', {})
    }
    const result = await this.hoom.httpPostPublic(`/token/refresh`, { refresh: refreshToken })
    localStorage.setItem(ACCESS_TOKEN, result.access)
    if (this.user) {
      // the one component that reacts to this, as of this writing, is Streem.
      this.onAuth(this.user, result.access)
    }
    return result.access
  }

  async signInJwt(): Promise<UserInfo> {
    const refresh = localStorage.getItem(REFRESH_TOKEN)
    if (!refresh) {
      throw new Error('no refresh token; cannot sign in using JWT')
    }
    const accessToken = await this.refreshAccessToken()
    this.processJwt({ access: accessToken, refresh: refresh })
    return this.fetchUserInfo()
  }

  private async fetchUserInfo() {
    const accessToken = localStorage.getItem(ACCESS_TOKEN)
    if (!accessToken) {
      throw new Error('cannot fetch user info without an access token')
    }
    const user = await this.hoom.httpGet(`/users/current`, accessToken)
    this.onAuth(user, accessToken)
    return user
  }

  async signOut(): Promise<void> {
    localStorage.removeItem(ACCESS_TOKEN)
    localStorage.removeItem(REFRESH_TOKEN)
    this.onSignOut()
  }

  init() {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN)
    if (!refreshToken) {
      return
    }
    this.signInJwt().catch(error => {
      console.log('failed to sign in via JWT', error)
      this.signOut().then()
    })
  }
}
