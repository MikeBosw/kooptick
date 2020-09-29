import { Auth0Client } from "@auth0/auth0-spa-js"
import { require } from "./nulls"

const getCallbackUrl = (): string => {
  return process.browser ? window.location.toString() : "https://www.kooptick.com/"
}

const auth0 = new Auth0Client({
  domain: require(process.env.NEXT_PUBLIC_AUTH0_DOMAIN),
  client_id: require(process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
  redirect_uri: getCallbackUrl(),
  useRefreshTokens: true,
})

export const signIn = async (): Promise<void> => {
  let token: unknown
  try {
    token = await auth0.getTokenSilently()
  } catch (e) {
    console.error("error attempting to get auth0 token", e)
    token = undefined
  }
  console.log("token from auth0:", token)
  if (!token) {
    await auth0.loginWithPopup()
  }
}

export const signOut = (): void => {
  auth0.logout({ returnTo: getCallbackUrl() })
}
