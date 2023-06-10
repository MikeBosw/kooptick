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
    if (!key || key.revision === null || key.revision === undefined) {
      return fn(input)
    }
    const keyStr = `${key.id}|v${key.revision}`
    const cached = cache.get(keyStr)
    const value = cached ? cached : fn(input)
    if (!cached) {
      cache.set(keyStr, value)
    }
    return value
  }
}
