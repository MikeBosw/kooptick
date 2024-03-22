import { getDefaultCurrency, formatMoney } from "./currency"

export const dollarStringToCents: (s: string) => number = (s) => {
  const sDigitsOnly = s.replace(/[^0-9.-]/g, "")
  if (sDigitsOnly.indexOf(".") < 0) {
    return Number(sDigitsOnly) * 100
  }
  const beforeDecimalSigned = sDigitsOnly.substring(0, sDigitsOnly.indexOf("."))
  const afterDecimal = sDigitsOnly.substring(sDigitsOnly.indexOf(".") + 1)
  if (!beforeDecimalSigned.match(/^-?[0-9]+$/)) {
    throw new Error("not a valid currency amount: " + s)
  }
  if (!afterDecimal.match(/^[0-9]?[0-9]?$/)) {
    throw new Error("not a valid currency amount: " + s)
  }
  const sign = beforeDecimalSigned.startsWith("-") ? -1 : 1
  const beforeDot = sign === -1 ? beforeDecimalSigned.substring(1) : beforeDecimalSigned
  return sign * (Number.parseInt(beforeDot) * 100 + Number.parseInt(afterDecimal.padEnd(2, "0")))
}

export const centsToDollarString: (cents: number) => string = (s) => `${toDollarFormat(s / 100)}`
export const centsToDollarStringUnadorned: (cents: number) => string = (cents) => {
  const inDollarFormat = toDollarFormat(Math.abs(cents) / 100)
  const sign = cents <= -0.5 ? "-" : ""
  return `${sign}${inDollarFormat.substring(1)}`
}

export const dollarsToCents: (dollars: number) => number = (d) => Math.round(d * 100)

export const toDollarFormat: (n: number) => string = (n: number) => {
  return formatMoney(getDefaultCurrency(), n)
}

const global =
  typeof window !== "undefined" ? (window as unknown as { money?: unknown }) : undefined
if (global) {
  global.money = { toDollarFormat, centsToDollarStringUnadorned }
}
