export const IS_DEV = process.env.NEXT_PUBLIC_ENV === "dev"

const IS_DEMO = process.env.NEXT_PUBLIC_IS_DEMO === "true"
const IS_BROWSER = typeof window !== "undefined"
const IS_MOBILE =
  typeof navigator !== "undefined" &&
  (navigator.userAgent.match(/Android/i) || navigator.userAgent.match(/iPhone/i))

export const Env: {
  readonly browser: boolean
  readonly demo: boolean
  readonly mobile: boolean
  readonly dev: boolean
} = {
  browser: IS_BROWSER,
  demo: IS_DEMO,
  mobile: !IS_MOBILE,
  dev: IS_DEV,
}
