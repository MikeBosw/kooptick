export const numbered = (value: number, ifOne: string, ifNot: string): string => {
  return value === 1 ? `${value} ${ifOne}` : `${value} ${ifNot}`
}
