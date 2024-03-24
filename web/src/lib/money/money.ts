import { Currency, formatMoney, getAdornment } from "./currency"
import CurrencyJS from "currency.js"

export const moneyStringToCents: (currency: Currency, amount: string) => number = (
  currency,
  amount
) => {
  const stripped = stripAdornment(currency, amount)
  return CurrencyJS(stripped).intValue
}

export const centsToMoneyString: (currency: Currency, cents: number) => string = (currency, s) =>
  `${formatMoney(currency, s / 100)}`

const stripAdornment = (currency: Currency, money: string): string => {
  const adornment = getAdornment(currency)
  const startTrimmed = adornment.start.symbol ? money.replaceAll(adornment.start.symbol, "") : money
  const endTrimmed = adornment.end.symbol
    ? startTrimmed.replaceAll(adornment.end.symbol, "")
    : startTrimmed
  return endTrimmed.trim()
}

export const centsToMoneyStringUnadorned: (currency: Currency, cents: number) => string = (
  currency,
  cents
) => {
  return stripAdornment(currency, formatMoney(currency, cents / 100))
}

export const moneyToCents: (money: number) => number = (d) => Math.round(d * 100)

const global =
  typeof window !== "undefined" ? (window as unknown as { money?: unknown }) : undefined
if (global) {
  global.money = {
    toDollarFormat: (n: number, currency: Currency) => formatMoney(currency, n),
    centsToDollarStringUnadorned: centsToMoneyStringUnadorned,
    getAdornment,
  }
}
