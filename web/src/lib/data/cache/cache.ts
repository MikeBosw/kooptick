import { IMPERSONATION_DEBUG_MODE } from "../../auth/auth-dev"

export type KeyOf<T> = (input: T) => { id: string; revision?: number | null } | null

const caches = new Map<string, Map<string, unknown>>()

type Work<T, V> = (input: T) => V

export const memoized = <T, V>(fn: Work<T, V>, cacheName: string, keyOf: KeyOf<T>): Work<T, V> => {
  const cacheMaybe = caches.get(cacheName)
  let cache: Map<string, V>
  if (!cacheMaybe) {
    cache = new Map<string, V>()
    caches.set(cacheName, cache)
  } else {
    cache = cacheMaybe as Map<string, V>
  }
  return (input: T): V => {
    const key = keyOf(input)
    const keyStr = key ? `${key.id}|v${key.revision ?? "<no revision>"}` : "<no key>"
    let value: V
    let cached: V | undefined
    if (!key || key.revision === null || key.revision === undefined) {
      cached = undefined
      value = fn(input)
    } else {
      cached = cache.get(keyStr)
      value = cached ? cached : fn(input)
      if (!cached) {
        cache.set(keyStr, value)
      }
    }
    if (IMPERSONATION_DEBUG_MODE && typeof window !== "undefined") {
      const global = window as {
        cacheStats?: Record<
          string,
          {
            queries: number
            hits: number
            misses: number
            hitsByKey: Map<string, number>
            missesByKey: Map<string, number>
          }
        >
      }
      const cacheStats = global.cacheStats || {}
      const theseStats = cacheStats[cacheName] || {
        queries: 0,
        hits: 0,
        misses: 0,
        hitsByKey: new Map(),
        missesByKey: new Map(),
      }
      theseStats.queries++
      if (cached) {
        theseStats.hits++
        theseStats.hitsByKey.set(keyStr, (theseStats.hitsByKey.get(`${keyStr}`) || 0) + 1)
      } else {
        theseStats.misses++
        theseStats.missesByKey.set(keyStr, (theseStats.hitsByKey.get(keyStr) || 0) + 1)
      }
      cacheStats[cacheName] = theseStats
      global.cacheStats = cacheStats
    }
    return value
  }
}
