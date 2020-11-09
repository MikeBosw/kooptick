export const be = <T>(value?: T | null | undefined): T => {
  if (value === null || value === undefined) {
    throw new Error("not present")
  }
  return value
}

export const beOrElse = <T>(value: T | null | undefined, fallback: T): T => {
  if (value === null || value === undefined) {
    return fallback
  }
  return value
}
