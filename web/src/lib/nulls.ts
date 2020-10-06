export const mustBe = <T>(value?: T | null): T => {
  if (value === null || value === undefined) {
    throw new Error("not present")
  }
  return value
}
