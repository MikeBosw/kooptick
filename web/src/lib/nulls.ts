export const be = <T>(value?: T | null | undefined): T => {
  if (value === null || value === undefined) {
    throw new Error("not present")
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
