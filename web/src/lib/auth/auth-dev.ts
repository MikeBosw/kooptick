const ALLOW_AUTH0_BYPASS =
  process.env.NEXT_PUBLIC_ENV === "dev" ? process.env.NEXT_PUBLIC_AUTH0_BYPASS === "true" : false
const HASURA_ADMIN_SECRET = `${
  process.env.NEXT_PUBLIC_ENV === "dev" ? process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET : ""
}`
const HASURA_USER_ID = `${
  process.env.NEXT_PUBLIC_ENV === "dev" ? process.env.NEXT_PUBLIC_HASURA_USER_ID : ""
}`

export const AUTH0_BYPASS = ALLOW_AUTH0_BYPASS &&
  !!HASURA_ADMIN_SECRET &&
  !!HASURA_USER_ID && {
  username: HASURA_USER_ID,
  secret: HASURA_ADMIN_SECRET,
}
