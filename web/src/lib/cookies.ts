import cookie from "js-cookie"
import { Env } from "./env/env"

export const Cookies = class {
  static set(key: string, value: string, days: number): void {
    if (!Env.browser) {
      return
    }
    cookie.set(key, value, { expires: days || 1, path: "/" })
  }

  static remove(key: string): void {
    if (!Env.browser) {
      return
    }
    cookie.remove(key)
  }

  static get(key: string): string | undefined {
    if (Env.browser) {
      return cookie.get(key)
    } else {
      return undefined
    }
  }
}
