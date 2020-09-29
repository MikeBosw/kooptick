export const require = <T>(value?: T): T => {
  if (value === null || value === undefined) {
    throw new Error("not present")
  }
  return value
}
