export const numbered = (value: number, ifOne: string, ifNot: string): string => {
  return value === 1 ? `${value} ${ifOne}` : `${value} ${ifNot}`
}

export const toSentenceCase = (value: string): string => {
  if (value.length <= 1) {
    return value.toUpperCase()
  }
  return `${value.substring(0, 1).toUpperCase()}${value.substring(1)}`
}
