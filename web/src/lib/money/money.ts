import { Env } from "../env/env"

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
  const s = String(Math.round(n * 100) / 100.0)
  const hasDot = s.indexOf(".") >= 0
  const pre = s.substring(0, hasDot ? s.indexOf(".") : s.length) || ""
  const post = (hasDot && s.substring(s.indexOf(".") + 1)) || ""
  const withSign = `${pre.padStart(1, "0")}.${post.padEnd(2, "0")}`
  if (withSign[0] === "-") {
    return `-$${withSign.substring(1)}`
  } else {
    return `$${withSign}`
  }
}

const global = typeof window !== "undefined" ? (window as unknown as { foo?: unknown }) : undefined
if (global) {
  global.foo = { toDollarFormat, centsToDollarStringUnadorned }
}
