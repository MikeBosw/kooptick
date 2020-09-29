import createAuth0Client, { Auth0Client } from "@auth0/auth0-spa-js"
import { mustBe } from "../nulls"

let _client: Auth0Client | undefined

export type AuthState = {
  readonly auth: Auth
  readonly kooptian?: unknown
}

export class Auth {
  private readonly onChange: (state: AuthState) => void
  private _state: AuthState

  constructor(onChange: (state: AuthState) => void) {
    this.onChange = onChange
    this._state = { auth: this }
  }

  get state(): AuthState {
    return this._state
  }

  async signIn(): Promise<void> {
    const auth0 = await this.init()
    if (this._state.kooptian) {
      return
    }
    if (process.env.NEXT_PUBLIC_AUTH0_POP_UP === "true") {
      await auth0.loginWithPopup()
    } else {
      console.info("logging in with redirect URI", getCallbackUrl())
      await auth0.loginWithRedirect({
        redirect_uri: getCallbackUrl(),
      })
    }
  }

  async signOut(): Promise<void> {
    const auth0 = await this.init()
    auth0.logout({ returnTo: getCallbackUrl() })
  }

  async init(): Promise<Auth0Client> {
    if (_client) {
      return _client
    }
    _client = await createAuth0Client({
      domain: mustBe(process.env.NEXT_PUBLIC_AUTH0_DOMAIN),
      client_id: mustBe(process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
      useRefreshTokens: true,
      cacheLocation: "localstorage",
    })
    await this.updateKooptianInfo()
    return _client
  }

  private async updateKooptianInfo() {
    const auth0 = await this.init()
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
        this._state = { auth: this, kooptian }
        this.onChange(this._state)
      }
    } catch (e) {
      console.error("error authenticating Kooptian", e)
    }
  }
}

const getCallbackUrl = (): string => {
  return process.browser ? window.location.toString() : "https://www.kooptick.com/"
}

const getExistingToken = async (client: Auth0Client) => {
  try {
    return await client.getTokenSilently({ redirect_uri: getCallbackUrl(), timeoutInSeconds: 3 })
  } catch (e) {
    return undefined
  }
}
