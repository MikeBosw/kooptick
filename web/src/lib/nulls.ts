export const be = <T>(value?: T | null | undefined): T => {
  if (value === null || value === undefined) {
    throw new Error("not present")
  }
  return value
}
