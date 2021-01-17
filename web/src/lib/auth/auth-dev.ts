const isDev = process.env.NEXT_PUBLIC_ENV === "dev"
const ALLOW_AUTH0_BYPASS = isDev ? process.env.NEXT_PUBLIC_AUTH0_BYPASS === "true" : false
const HASURA_ADMIN_SECRET = `${isDev ? process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET : ""}`
const HASURA_USER_ID = `${isDev ? process.env.NEXT_PUBLIC_HASURA_USER_ID : ""}`
const HASURA_ROLE = `${(isDev && process.env.NEXT_PUBLIC_HASURA_ROLE) || "kooptian"}`

export const AUTH0_BYPASS = ALLOW_AUTH0_BYPASS &&
  !!HASURA_ADMIN_SECRET &&
  !!HASURA_USER_ID && {
  username: HASURA_USER_ID,
  secret: HASURA_ADMIN_SECRET,
  role: HASURA_ROLE,
}

export const ktgHeaders = <T>(headers: T): T | unknown =>
  (AUTH0_BYPASS && {
    "x-hasura-user-id": AUTH0_BYPASS.username,
    "x-hasura-admin-secret": AUTH0_BYPASS.secret,
    "x-hasura-role": AUTH0_BYPASS.role,
  }) ||
  headers
