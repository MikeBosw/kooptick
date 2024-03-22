import { Currency } from "../money/currency"
import { useKooptianPrefs } from "./kooptian-ops"
import { NamedKtgResult } from "../ktg/ktg"

export const useDefaultInvoiceCurrency = (): NamedKtgResult<Currency> => {
  const result = useKooptianPrefs()
  if (!result.data) {
    return result
  }
  return { data: result.data.i18n.currency, name: "currency", loading: false }
}
