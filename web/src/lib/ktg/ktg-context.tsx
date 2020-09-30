import React, { useContext } from "react"
import { mustBe } from "../nulls"
import { KtgClient } from "./ktg"

const noKtg = (): KtgClient | undefined => {
  return undefined
}

export const KtgContext: React.Context<KtgClient | undefined> = React.createContext(noKtg())
export const KtgProvider = KtgContext.Provider
export const useKtg: () => KtgClient = () => mustBe(useContext(KtgContext))
