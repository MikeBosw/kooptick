import createAuth0Client, { Auth0Client } from "@auth0/auth0-spa-js"
import { mustBe } from "../nulls"

let _client: Auth0Client | undefined

export type AuthState = {
  readonly auth: Auth
  readonly pending: boolean
  readonly kooptian?: unknown
}

export class Auth {
  private readonly onChange: (state: AuthState) => void
  private _state: AuthState

  constructor(onChange: (state: AuthState) => void) {
    this.onChange = (s) => {
      this._state = s
      onChange(s)
    }
    this._state = { auth: this, pending: false }
  }

  get state(): AuthState {
    return this._state
  }

  async signIn(): Promise<void> {
    const auth0 = await this.init()
    if (!auth0) {
      return
    }
    if (this._state.kooptian) {
      return
    }
    if (process.env.NEXT_PUBLIC_AUTH0_POP_UP === "true") {
      await auth0.loginWithPopup()
    } else {
      console.info("logging in with redirect URI", getLoginHandlerUrl())
      await auth0.loginWithRedirect({
        redirect_uri: getLoginHandlerUrl(),
      })
    }
  }

  async signOut(): Promise<void> {
    const auth0 = await this.init()
    if (!auth0) {
      return
    }
    auth0.logout({ returnTo: getLogoutHandlerUrl() })
  }

  async init(): Promise<Auth0Client | undefined> {
    if (!process.browser) {
      return undefined
    }
    if (_client) {
      return _client
    }
    this.onChange({ ...this._state, pending: true })
    try {
      _client = await createAuth0Client({
        domain: mustBe(process.env.NEXT_PUBLIC_AUTH0_DOMAIN),
        client_id: mustBe(process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
        useRefreshTokens: true,
        cacheLocation: "localstorage",
      })
      await this.updateKooptianInfo()
    } finally {
      this.onChange({ ...this._state, pending: false })
    }
    return _client
  }

  private async updateKooptianInfo() {
    const auth0 = await this.init()
    if (!auth0) {
      return
    }
    if (process.browser && window.location.hash === "#auth") {
      try {
        await auth0.handleRedirectCallback()
      } catch (e) {
        console.log("error handling auth0 redirect callback", e)
      }
      if (process.browser) {
        const urlWithoutAuth = getUrlWithoutAuth()
        window.location.replace(urlWithoutAuth)
      }
    }
    try {
      let kooptian: unknown
      if ((await auth0.isAuthenticated()) && (await getExistingToken(auth0))) {
        kooptian = await auth0.getUser()
      } else {
        kooptian = undefined
      }
      if (JSON.stringify(kooptian) !== JSON.stringify(this._state.kooptian)) {
        if (kooptian) {
          console.info("Kooptian is authenticated as", kooptian)
        } else {
          console.info("Kooptian is either logged out or a first-time visitor")
        }
        this.onChange({ auth: this, kooptian, pending: false })
      }
    } catch (e) {
      console.error("error authenticating Kooptian", e)
    }
  }
}

const getUrlWithoutAuth = (): string => {
  return process.browser
    ? `${window.location.protocol}//${window.location.hostname}${
      window.location.port ? ":" + window.location.port : ""
    }${window.location.pathname}`
    : "https://www.kooptick.com/"
}

const getLoginHandlerUrl = (): string => {
  return process.browser
    ? `${window.location.protocol}//${window.location.hostname}${
      window.location.port ? ":" + window.location.port : ""
    }/#auth`
    : "https://www.kooptick.com/#auth"
}

const getLogoutHandlerUrl = (): string => {
  return process.browser
    ? `${window.location.protocol}//${window.location.hostname}${
      window.location.port ? ":" + window.location.port : ""
    }/`
    : "https://www.kooptick.com"
}

const getExistingToken = async (client: Auth0Client) => {
  try {
    return await client.getTokenSilently({
      redirect_uri: getLoginHandlerUrl(),
      timeoutInSeconds: 3,
    })
  } catch (e) {
    return undefined
  }
}
