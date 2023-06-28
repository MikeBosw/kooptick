import { Env } from "./env/env"
import { AUTH0_BYPASS } from "./auth/auth-dev"

interface HasToString {
  toString: () => string
}

const turnEachEntryToJsonIfPossible = <T extends HasToString | undefined | null>(
  o: T
): string | undefined => {
  if (typeof o !== "object") {
    return undefined
  }
  try {
    const entries: [string, HasToString | null | undefined][] = Array.from(
      Object.entries(o as HasToString)
    )
    const copy: Record<string, unknown> = {}
    for (const [key, value] of entries) {
      let jsonizable: unknown
      try {
        JSON.stringify(value)
        jsonizable = value
      } catch (e) {
        jsonizable = `${value}`
      }
      copy[key] = jsonizable
    }
    return JSON.stringify(copy)
  } catch (e) {
    return undefined
  }
}

const JsonSafe = {
  /** Returns the object as a JSON string or as another string representation if JSON serialization
   * was not possible. */
  stringify: <T extends HasToString | undefined | null>(o: T): string => {
    if (o === undefined || o === null) {
      return JSON.stringify(o)
    }
    try {
      return JSON.stringify(o)
    } catch (e) {
      if (typeof o === "object") {
        return turnEachEntryToJsonIfPossible(o) || `${o}`
      } else {
        return `${o}`
      }
    }
  },

  /** Returns the object as a JSON string, or undefined if JSON serialization was not possible. */
  stringifyIfPossible: <T extends HasToString | undefined | null>(o: T): string | undefined => {
    if (o === undefined || o === null) {
      return JSON.stringify(o)
    }
    try {
      return JSON.stringify(o)
    } catch (e) {
      if (typeof o === "object") {
        return turnEachEntryToJsonIfPossible(o)
      }
      return undefined
    }
  },
}

if ((Env.browser && Env.dev) || AUTH0_BYPASS) {
  const global = window as { JsonSafe?: typeof JsonSafe }
  global.JsonSafe = JsonSafe
}

export default JsonSafe
