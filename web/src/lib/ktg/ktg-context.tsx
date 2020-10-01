import React, { useContext } from "react"
import { KtgClient } from "./ktg"
import { mustBe } from "../nulls"

const noKtg = (): KtgClient | undefined => {
  return undefined
}

export const KtgContext: React.Context<KtgClient | undefined> = React.createContext(noKtg())
export const KtgProvider = KtgContext.Provider
export const useKtg: () => KtgClient = () => mustBe(useContext(KtgContext))
