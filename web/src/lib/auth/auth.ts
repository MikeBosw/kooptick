import createAuth0Client, { Auth0Client } from "@auth0/auth0-spa-js"
import { mustBe } from "../nulls"
import Router from "next/router"
import Kooptian from "../../entity/kooptian"
import { ApolloClient, NormalizedCacheObject } from "@apollo/client"
import { createApolloClient } from "../apollo/apollo"
import gql from "graphql-tag"

const CREATE_OR_GET_KOOPTIAN = gql`
  mutation InsertKooptian($username: String!) {
    insert_kooptian(
      objects: { username: $username }
      on_conflict: { constraint: kooptian_username_key, update_columns: username }
    ) {
      returning {
        id
      }
    }
  }
`

export type AuthState = {
  readonly auth: Auth
  readonly pending: boolean
  readonly kooptian?: Kooptian
}

export interface Auth {
  state: AuthState
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

class AuthImpl implements Auth {
  private readonly _onChange: (state: AuthState) => void
  private _state: AuthState
  private _auth0?: Auth0Client
  private _ktg?: ApolloClient<NormalizedCacheObject>
  onChange: (state: AuthState) => void

  constructor(onChange: (state: AuthState) => void) {
    this.onChange = onChange
    this._onChange = (s) => {
      this._state = s
      this.onChange(s)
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
    if (!this._auth0) {
      return
    }
    this._ktg = undefined
    this._auth0.logout({ returnTo: getLogoutHandlerUrl() })
  }

  async init(): Promise<Auth0Client | undefined> {
    if (!process.browser) {
      return undefined
    }
    if (this._auth0) {
      return this._auth0
    }
    try {
      this._auth0 = await createAuth0Client({
        domain: mustBe(process.env.NEXT_PUBLIC_AUTH0_DOMAIN),
        client_id: mustBe(process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
        useRefreshTokens: true,
        cacheLocation: "localstorage",
        audience: "ktg",
      })
      await this.updateKooptianInfo()
    } finally {
      if (this._state.pending) {
        this._onChange({ ...this._state, pending: false })
      }
    }
    return this._auth0
  }

  private async updateKooptianInfo() {
    const auth0 = await this.init()
    if (!auth0) {
      return
    }
    if (process.browser && window.location.hash === "#auth") {
      this._onChange({ ...this._state, pending: true })
      try {
        await auth0.handleRedirectCallback()
      } catch (e) {
        console.log("error handling auth0 redirect callback", e)
      }
      if (process.browser) {
        await Router.push("/")
      }
    }
    let kooptian: Kooptian | undefined
    const isAuthenticated = await auth0.isAuthenticated()
    if (isAuthenticated) {
      this._onChange({ ...this._state, pending: true })
      const token = await getExistingToken(auth0)
      console.log("auth token:", token)
      if (!token) {
        return
      }
      this._ktg = createApolloClient({}, token)
      const kooptianUnauthenticated = await auth0.getUser()
      if (!kooptianUnauthenticated) {
        return
      }
      const username = kooptianUnauthenticated.email
      const { data, errors } = await this._ktg.mutate({
        mutation: CREATE_OR_GET_KOOPTIAN,
        variables: { username },
      })
      if (errors?.length) {
        console.error("error querying id of Kooptian", kooptianUnauthenticated, "-", errors)
        return
      }
      console.log("data:", data)
      let id: string
      if (data.insert_kooptian?.returning?.length) {
        id = data.insert_kooptian.returning[0].id
      } else {
        throw new Error("Kooptian could not be authenticated")
      }
      kooptian = { ...kooptianUnauthenticated, id, username }
    }
    if (JSON.stringify(kooptian) !== JSON.stringify(this._state.kooptian)) {
      if (kooptian) {
        console.info("Kooptian is authenticated as", kooptian)
      } else {
        console.info("Kooptian is either logged out or a first-time visitor")
      }
      this._onChange({ auth: this, kooptian, pending: false })
    }
  }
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

const _globalAuth = new AuthImpl((state) =>
  console.log("auth status:", { kooptian: state.kooptian, pending: state.pending })
)
_globalAuth
  .init()
  .then()
  .catch((e) => console.error("authentication failure:", e))

export const createAuth = (onChange: (state: AuthState) => void): Auth => {
  _globalAuth.onChange = onChange
  return _globalAuth
}
