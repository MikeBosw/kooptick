// do not import anything here unless you've gone and checked that it won't cause an import cycle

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
  readonly getStoredString: (key: string) => string | null
  readonly getStoredBoolean: (key: string) => boolean
} = {
  browser: IS_BROWSER,
  demo: IS_DEMO,
  mobile: !IS_MOBILE,
  dev: IS_DEV,
  getStoredString: (key: string) => {
    if (!Env.browser) {
      return null
    }
    return window.localStorage.getItem(key)
  },
  getStoredBoolean: (key: string) => {
    const value = (Env.getStoredString(key) || "false").trim().toLowerCase()
    return value === "true" || value === "t" || value === "1" || value === "yes" || value === "y"
  },
}
