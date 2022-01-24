export const be = <T>(value: T | null | undefined, desc?: string): T => {
  // it was a mistake to make desc optional, and maybe this function just shouldn't have been created
  if (value === null || value === undefined) {
    throw new Error(`not present${desc ? ": " + desc : ""}`)
  }
  return value
}

export const beOrElse = <T>(value: T | null | undefined, fallback: T, name?: string): T => {
  if (value === null || value === undefined) {
    if (name) {
      console.log(`${name} was nullish; falling back to ${fallback}`)
    }
    return fallback
  }
  return value
}

export const ifExists = <T, V>(
  value: T | null | undefined,
  transform: (v: T) => V
): V | undefined => {
  if (value === null || value === undefined) {
    return undefined
  }
  return transform(value)
}
