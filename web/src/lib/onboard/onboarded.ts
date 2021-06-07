import { Cookies } from "../cookies"

const HINT_COOKIE = "onboard-hint"
const HINT_ONBOARDED = "onboarded"

export const Onboarded = class {
  public static getHint(): "onboarded" | "unknown" {
    if (!process.browser) {
      return "unknown"
    }
    return Cookies.get(HINT_COOKIE) === HINT_ONBOARDED ? HINT_ONBOARDED : "unknown"
  }

  public static mark(): void {
    if (!process.browser) {
      return
    }
    Cookies.set(HINT_COOKIE, HINT_ONBOARDED, 30)
  }

  public static unmark(): void {
    if (!process.browser) {
      return
    }
    Cookies.remove(HINT_COOKIE)
  }
}
