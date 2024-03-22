import CurrencyJS from "currency.js"

export type Currency = {
  // BCP 47 language tag or the word "default", e.g., "en-US"
  readonly locale: string
  // ISO 4217 currency code, e.g., "USD"
  readonly code: string
}

export type Adornment = {
  readonly start: { readonly symbol?: string }
  readonly end: { readonly symbol?: string }
}

const DEFAULT_CURRENCY: Currency = { locale: "en-US", code: "USD" }

export const getDefaultCurrency = () => DEFAULT_CURRENCY

const FORMAT_BY_CURRENCY = new Map<string, Intl.NumberFormat>()
const ADORNMENT_BY_CURRENCY: Map<string, Adornment> = new Map()

const moneyFormat: (currency: Currency) => Intl.NumberFormat = (currency) => {
  const format = FORMAT_BY_CURRENCY.get(currency.code)
  if (format) {
    return format
  }
  const newFormat = new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: currency.code,
  })
  FORMAT_BY_CURRENCY.set(currency.code, newFormat)
  return newFormat
}

const VALUE_PARTS: readonly Intl.NumberFormatPartTypes[] = [
  "integer",
  "decimal",
  "fraction",
  "minusSign",
  "plusSign",
]

export const getAdornment: (currency: Currency) => Adornment = (currency) => {
  const cached = ADORNMENT_BY_CURRENCY.get(currency.code)
  if (cached) {
    return cached
  }
  const example = moneyFormat(currency).formatToParts(1.23)
  const start: { symbol?: string } = {}
  const end: { symbol?: string } = {}
  let haveReachedValue = false
  for (const numberFormatPart of example) {
    if (numberFormatPart.type in VALUE_PARTS) {
      haveReachedValue = true
      continue
    }
    if (numberFormatPart.type === "currency") {
      if (haveReachedValue) {
        end.symbol = numberFormatPart.value
      } else {
        start.symbol = numberFormatPart.value
      }
    }
  }
  const adornment = { start, end }
  ADORNMENT_BY_CURRENCY.set(currency.code, adornment)
  return adornment
}

export const formatCents: (currency: Currency, cents: number) => string = (currency, cents) => {
  return moneyFormat(currency).format(cents / 100)
}

export const formatMoney: (currency: Currency, amount: number) => string = (currency, amount) => {
  return moneyFormat(currency).format(amount)
}

const moneyStrToCurrencyJS: (currency: Currency, text: string) => CurrencyJS | undefined = (
  currency,
  text
) => {
  if (text.trim() === "") {
    return undefined
  }
  const money = CurrencyJS(text)
  const thereAndBack = CurrencyJS(moneyFormat(currency).format(money.value))
  if (money.intValue !== thereAndBack.intValue) {
    return undefined
  }
  return money
}

// Takes a string as an input and checks if it can be parsed as money. If the string can be parsed as money, returns the
// parsed float value. Otherwise, returns undefined.
export const moneyStrToFloat: (currency: Currency, text: string) => number | undefined = (
  currency,
  text
) => {
  return moneyStrToCurrencyJS(currency, text)?.value
}

// Takes a string as an input and checks if it can be parsed as money. If the string can be parsed as money, returns the
// parsed float value. Otherwise, returns undefined.
export const moneyStrToCents: (currency: Currency, text: string) => number | undefined = (
  currency,
  text
) => {
  return moneyStrToCurrencyJS(currency, text)?.intValue
}
