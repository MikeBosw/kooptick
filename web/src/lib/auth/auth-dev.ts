// do not import anything here unless you've gone and checked that it won't cause an import cycle

import { Env, IS_DEV } from "../env/env"

const ALLOW_AUTH0_BYPASS = IS_DEV ? process.env.NEXT_PUBLIC_AUTH0_BYPASS === "true" : false
const HASURA_ADMIN_SECRET = `${IS_DEV ? process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET : ""}`
const HASURA_USER_ID = `${IS_DEV ? process.env.NEXT_PUBLIC_HASURA_USER_ID : ""}`
const HASURA_ROLE = `${(IS_DEV && process.env.NEXT_PUBLIC_HASURA_ROLE) || "kooptian"}`

type Auth0Bypass = {
  username: string
  secret: string
  role: string
}

const getAuth0BypassFromEnv = (): Auth0Bypass | undefined => {
  return (
    (ALLOW_AUTH0_BYPASS &&
      !!HASURA_ADMIN_SECRET &&
      !!HASURA_USER_ID && {
      username: HASURA_USER_ID,
      secret: HASURA_ADMIN_SECRET,
      role: HASURA_ROLE,
    }) ||
    undefined
  )
}

const AUTH0_BYPASS_FROM_ENV = getAuth0BypassFromEnv()

const getDeepImpersonationMode = (): boolean | undefined => {
  if (!Env.browser) {
    return undefined
  }
  if (Env.demo) {
    return true
  }
  const asString = window.localStorage.getItem("DEEP_IMPERSONATION_MODE")
  if (asString === null) {
    return undefined
  }
  return asString === "true"
}

const getAuth0BypassFromStorage = (): Auth0Bypass | undefined => {
  if (!Env.browser) {
    return undefined
  }
  const asString = window.localStorage.getItem("AUTH0_BYPASS")
  if (!asString) {
    return undefined
  }
  const asObject = JSON.parse(asString)
  if (!asObject.username || !asObject.secret || !asObject.role) {
    return undefined
  }
  return asObject as Auth0Bypass
}

const AUTH0_BYPASS_FROM_STORAGE = getAuth0BypassFromStorage()

export const AUTH0_BYPASS = AUTH0_BYPASS_FROM_ENV || AUTH0_BYPASS_FROM_STORAGE

export const IMPERSONATION_DEBUG_MODE = !!AUTH0_BYPASS && !getDeepImpersonationMode()

export const IMPERSONATION_DEEP_MODE = !!AUTH0_BYPASS && getDeepImpersonationMode()

export const ktgHeaders = <T extends Record<string, unknown>>(
  headers: T
): T | Record<string, string> =>
    (AUTH0_BYPASS && {
      "x-hasura-user-id": AUTH0_BYPASS.username,
      "x-hasura-admin-secret": AUTH0_BYPASS.secret,
      "x-hasura-role": AUTH0_BYPASS.role,
    }) ||
  headers
