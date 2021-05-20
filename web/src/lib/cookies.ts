import cookie from "js-cookie"

export const Cookies = class {
  static set(key: string, value: string, days: number): void {
    if (!process.browser) {
      return
    }
    cookie.set(key, value, { expires: days || 1, path: "/" })
  }

  static remove(key: string): void {
    if (!process.browser) {
      return
    }
    cookie.remove(key)
  }

  static get(key: string): string | undefined {
    if (process.browser) {
      return cookie.get(key)
    } else {
      return undefined
    }
  }
}
