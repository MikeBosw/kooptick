import createAuth0Client, { Auth0Client } from "@auth0/auth0-spa-js"
import { mustBe } from "../nulls"

const getCallbackUrl = (): string => {
  return process.browser ? window.location.toString() : "https://www.kooptick.com/"
}

let _client: Auth0Client | undefined

const init = async () => {
  if (_client) {
    return _client
  }
  _client = await createAuth0Client({
    domain: mustBe(process.env.NEXT_PUBLIC_AUTH0_DOMAIN),
    client_id: mustBe(process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
    useRefreshTokens: true,
    cacheLocation: "localstorage",
  })
  return _client
}

const getExistingToken = async () => {
  const auth0 = await init()
  try {
    return await auth0.getTokenSilently({ redirect_uri: getCallbackUrl(), timeoutInSeconds: 3 })
  } catch (e) {
    return undefined
  }
}

export const signIn = async (): Promise<void> => {
  const auth0 = await init()
  if ((await auth0.isAuthenticated()) && (await getExistingToken())) {
    console.info("not signing up because Kooptian is already authenticated", getCallbackUrl())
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

export const signOut = async (): Promise<void> => {
  const auth0 = await init()
  auth0.logout({ returnTo: getCallbackUrl() })
}
