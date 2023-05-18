import createAuth0Client, { Auth0Client } from "@auth0/auth0-spa-js"
import { be } from "../nulls"
import Router from "next/router"
import Kooptian from "../../entity/kooptian"
import { getOrCreateKtgClient, KtgClient } from "../ktg/ktg"
import gql from "graphql-tag"
import { InsertOrGetKooptianMutation } from "../../generated/graphql"
import { AUTH0_BYPASS } from "./auth-dev"
import { createEmptyKooptianPrefs } from "../../entity/kooptian-prefs"
import { Cookies } from "../cookies"
import { Routes } from "../route/route"
import { Env } from "../env/env"

const AUTH0_AUDIENCE = `${process.env.NEXT_PUBLIC_AUTH0_AUDIENCE}`

// we update the username because it results in an id being returned. the username isn't actually
// changed; the update only triggers on a row where the username conflicts.
const CREATE_OR_GET_KOOPTIAN = gql`
  mutation InsertOrGetKooptian($username: String!, $prefs: jsonb!) {
    insert_kooptian(
      objects: { username: $username, prefs: $prefs }
      on_conflict: { constraint: kooptian_username_key, update_columns: [username] }
    ) {
      returning {
        id
      }
    }
  }
`

export type AuthState = {
  readonly auth: Auth
  readonly loading: boolean
  readonly signingIn: boolean
  readonly kooptian?: Kooptian
  readonly ktg?: KtgClient
}

export interface Auth {
  readonly state: AuthState
  readonly signIn: () => Promise<void>
  readonly signUp: () => Promise<void>
  readonly signOut: () => void
  readonly getHint: () => "signed-in" | undefined
  readonly init: () => Promise<Auth0Client | undefined>
  readonly setSignedInDestination: (destination: string | null) => void
  readonly getSignedInDestination: () => string | null
}

const SIGN_OUT_HASH = "sign-out"
const AUTH_HASH = "auth"
const HINT_COOKIE = "auth-hint"
const HINT_SIGNED_IN = "signed-in"

function isLoading() {
  if (!Env.browser) {
    return true
  }
  return window.location.hash === `#${AUTH_HASH}` || Cookies.get(HINT_COOKIE) === HINT_SIGNED_IN
}

function isSigningIn() {
  if (!Env.browser) {
    return false
  }
  return window.location.hash === `#${AUTH_HASH}` || Cookies.get(HINT_COOKIE) === HINT_SIGNED_IN
}

class AuthImpl implements Auth {
  onAuthChange: (state: AuthState) => void
  private readonly setState: (state: AuthState) => void
  private auth0?: Auth0Client
  private signedInDestination: string | undefined

  constructor(onAuthChange: (state: AuthState) => void) {
    this.onAuthChange = onAuthChange
    this.setState = (s) => {
      if (
        JSON.stringify(s.kooptian) === JSON.stringify(this._state.kooptian) &&
        s.loading === this._state.loading
      ) {
        return
      }
      console.info("auth status:", { kooptian: s.kooptian, pending: s.loading })
      if (s.kooptian) {
        console.info("setting signed-in hint cooked", { HINT_COOKIE, HINT_SIGNED_IN })
        Cookies.set(HINT_COOKIE, HINT_SIGNED_IN, 7)
      }
      this._state = s
      this.onAuthChange(s)
    }
    const loading = isLoading()
    const signingIn = isSigningIn()
    this._state = { auth: this, loading, signingIn }
  }

  private _state: AuthState

  getHint(): "signed-in" | undefined {
    if (!Env.browser) {
      return undefined
    }
    if (this._state.kooptian) {
      return "signed-in"
    }
    const hint = Cookies.get(HINT_COOKIE) === HINT_SIGNED_IN ? HINT_SIGNED_IN : undefined
    if (hint === HINT_SIGNED_IN) {
      console.log("removing signed-in hint")
    }
    Cookies.remove(HINT_COOKIE)
    return hint
  }

  get state(): AuthState {
    return this._state
  }

  async signIn(): Promise<void> {
    await this.signInOrUp("signIn")
  }

  async signUp(): Promise<void> {
    await this.signInOrUp("signUp")
  }

  private async signInOrUp(mode: "signIn" | "signUp") {
    const auth0 = await this.init()
    if (!auth0) {
      return
    }
    if (this._state.kooptian) {
      return
    }
    // the "mode" param doesn't have any effect, le sigh
    if (process.env.NEXT_PUBLIC_AUTH0_POP_UP === "true") {
      await auth0.loginWithPopup({ mode })
      try {
        await this.loadExistingKooptian()
      } catch (e) {
        console.error(e)
        if (process.env.NEXT_PUBLIC_ENV !== "dev") {
          this.signOut(true)
        }
      }
    } else {
      console.info("logging in with redirect URI", getLoginHandlerUrl())
      await auth0.loginWithRedirect({
        mode,
        screen_hint: mode === "signUp" ? "signup" : "login",
        redirect_uri: getLoginHandlerUrl(),
      })
    }
  }

  signOut(force?: boolean, reason?: string): void {
    if (!this._state.kooptian && !force) {
      console.log("not signed in")
      this.setState({ loading: false, auth: this, signingIn: false, kooptian: undefined })
      return
    }
    console.log("signing out", this._state.kooptian?.username || reason || "due to error")
    Cookies.remove(HINT_COOKIE)
    if (!this.auth0) {
      console.log("no auth0, nothing will be done")
    }
    this.setState({ loading: false, auth: this, signingIn: false })
    if (Env.browser) {
      const signOutAuth0 = () => {
        // this makes the change immediately but doesn't clear the cache
        this.auth0?.logout({ localOnly: true })
        // this clears caches. but it causes a redirect :(
        this.auth0?.logout({ localOnly: false, returnTo: getLoginHandlerUrl(SIGN_OUT_HASH) })
      }
      if (Router.router) {
        Routes.go(Router.router, "/", "non-click").finally(signOutAuth0)
      } else {
        signOutAuth0()
      }
    }
  }

  async init(): Promise<Auth0Client | undefined> {
    if (!Env.browser) {
      return undefined
    }
    if (this.auth0) {
      return this.auth0
    }
    try {
      if (!AUTH0_BYPASS) {
        this.auth0 = await createAuth0Client({
          domain: be(process.env.NEXT_PUBLIC_AUTH0_DOMAIN),
          client_id: be(process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
          useRefreshTokens: true,
          cacheLocation: "localstorage",
          audience: AUTH0_AUDIENCE,
        })
      }
      try {
        await this.loadExistingKooptian()
      } catch (e) {
        console.error(e)
        if (process.env.NEXT_PUBLIC_ENV !== "dev") {
          this.signOut(true)
        }
      }
    } finally {
      if (this._state.loading) {
        this.setState({ ...this._state, loading: false })
      }
    }
    return this.auth0
  }

  private async loadExistingKooptian() {
    let toKooptian: (id: string, username: string) => Kooptian
    let username: string
    let token: string
    if (AUTH0_BYPASS) {
      username = AUTH0_BYPASS.username
      token = ""
      toKooptian = (id, username) => ({
        id,
        username,
        email: username,
        email_verified: true,
      })
    } else {
      const auth0 = await this.init()
      if (!auth0) {
        return
      }
      if (Env.browser && window.location.hash === `#${AUTH_HASH}`) {
        this.setState({ ...this._state, loading: true })
        try {
          await auth0.handleRedirectCallback()
          if (Env.browser) {
            console.info(
              `auth callback handled; dropping query params, going to ${Router.pathname}`
            )
            await Routes.go(Router, Router.pathname, "non-click")
          }
        } catch (e) {
          // this can happen without it being a problem
          console.info("error handling auth0 redirect callback", e)
        }
      }
      const isAuthenticated = await auth0.isAuthenticated()
      if (!isAuthenticated) {
        this.signOut()
        return
      }
      this.setState({ ...this._state, loading: true })
      console.info("getting existing auth token")
      const tokenMaybe = await getExistingToken(auth0)
      if (!tokenMaybe) {
        this.signOut()
        return
      }
      token = tokenMaybe
      console.info("getting ktg client")
      const kooptianFromAuth0 = await auth0.getUser()
      if (!kooptianFromAuth0) {
        this.signOut()
        return
      }
      console.info("getting kooptian id")
      const email = kooptianFromAuth0.email
      if (!email) {
        this.signOut()
        return
      }
      username = email
      toKooptian = (id, username) => ({
        ...kooptianFromAuth0,
        email_verified: !!kooptianFromAuth0.email_verified,
        email,
        id,
        username,
      })
    }
    const { ktg } = getOrCreateKtgClient(token, (e) => {
      console.error("auth error; logging out", e)
      this.signOut()
    })
    const { data, errors } = await ktg.mutate<InsertOrGetKooptianMutation>({
      mutation: CREATE_OR_GET_KOOPTIAN,
      variables: { username, prefs: createEmptyKooptianPrefs() },
    })
    if (errors?.length) {
      throw new Error(`could not find or create id for Kooptian ${username}: ${errors}`)
    }
    console.info(`for ${username}, data:`, data)
    if (!data?.insert_kooptian?.returning?.length) {
      throw new Error(`could not find or create id for Kooptian ${username}`)
    }
    const id: string = data.insert_kooptian.returning[0].id
    const kooptian = toKooptian(id, username)
    if (JSON.stringify(kooptian) === JSON.stringify(this._state.kooptian)) {
      // already logged in, do nothing
      return
    }
    if (kooptian) {
      console.info("Kooptian is authenticated as", kooptian.username)
    } else {
      console.info("Kooptian is either logged out or a first-time visitor")
    }
    this.setState({ auth: this, kooptian, loading: false, ktg, signingIn: false })
  }

  getSignedInDestination(): string | null {
    return this.signedInDestination || null
  }

  setSignedInDestination(destination: string | null): void {
    this.signedInDestination = destination || undefined
  }
}

const getLoginHandlerUrl = (hash = AUTH_HASH): string => {
  return Env.browser
    ? `${window.location.protocol}//${window.location.hostname}${
      window.location.port ? ":" + window.location.port : ""
    }/#${hash}`
    : `https://www.kooptick.com/#${hash}`
}

const getExistingToken = async (client: Auth0Client): Promise<string | undefined> => {
  try {
    return await client.getTokenSilently({
      redirect_uri: getLoginHandlerUrl(),
      timeoutInSeconds: 3,
    })
  } catch (e) {
    return undefined
  }
}

const _globalAuth = new AuthImpl(() => undefined)

_globalAuth
  .init()
  .then()
  .catch((e) => console.error("authentication failure:", e))

export const createAuth = (onChange: (state: AuthState) => void): Auth => {
  _globalAuth.onAuthChange = onChange
  return _globalAuth
}
