import { toTitleCase as toTitleCaseLA } from "../loopathena/text"

export const pl = (noun: string, n: number): string => {
  return n === 1 ? noun : `${noun}s`
}

export const ifPlural = (value: number, ifPlural: string, ifNot = ""): string => {
  return value === 1 ? `${ifNot}` : `${ifPlural}`
}

export const numbered = (value: number, ifOne: string, ifNot: string): string => {
  return value === 1 ? `${value} ${ifOne}` : `${value} ${ifNot}`
}

export const toSentenceCase = (value: string): string => {
  if (value.length <= 1) {
    return value.toUpperCase()
  }
  return `${value.substring(0, 1).toUpperCase()}${value.substring(1)}`
}

export const joinTheTruthy = (strings: readonly (string | undefined | false | null)[]): string => {
  const filtered = strings.filter((s) => !!s) as readonly string[]
  return filtered.reduce((a, b) => `${a} ${b}`, "").trim()
}

export const rateToPercentage = (rate: number): string => {
  return `${rateToPercentageUnadorned(rate)}%`
}

export const rateToPercentageUnadorned = (rate: number): string => {
  return `${(rate * 100).toFixed(1)}`
}

export const toTitleCase = toTitleCaseLA

export const NUMBER_WITH_HUNDREDTHS = /^-?[0-9]*[.]?[0-9]?[0-9]?$/
