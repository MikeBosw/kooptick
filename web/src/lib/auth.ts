import { Auth0Client } from "@auth0/auth0-spa-js"
import { mustBe } from "./nulls"

const getCallbackUrl = (): string => {
  return process.browser ? window.location.toString() : "https://www.kooptick.com/"
}

const auth0 = new Auth0Client({
  domain: mustBe(process.env.NEXT_PUBLIC_AUTH0_DOMAIN),
  client_id: mustBe(process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
  useRefreshTokens: true,
})

const getExistingToken = async () => {
  try {
    return await auth0.getTokenSilently({ redirect_uri: getCallbackUrl(), timeoutInSeconds: 3 })
  } catch (e) {
    return undefined
  }
}

export const signIn = async (): Promise<void> => {
  if ((await getExistingToken()) || (await auth0.isAuthenticated())) {
    console.info("not signing up because Kooptian is already authenticated", getCallbackUrl())
    return
  }
  console.info("logging in with redirect URI", getCallbackUrl())
  await auth0.loginWithRedirect({
    redirect_uri: getCallbackUrl(),
    display: "popup",
    prompt: "none",
  })
}

export const signOut = (): void => {
  auth0.logout({ returnTo: getCallbackUrl() })
}
