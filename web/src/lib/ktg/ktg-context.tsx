import React, { useContext } from "react"
import { KtgClient } from "./ktg"
import { mustBe } from "../nulls"
import {
  ApolloError,
  DocumentNode,
  OperationVariables,
  SubscriptionHookOptions,
  TypedDocumentNode,
  useSubscription,
} from "@apollo/client"

const noKtg = (): KtgClient | undefined => {
  return undefined
}

export const KtgContext: React.Context<KtgClient | undefined> = React.createContext(noKtg())
export const KtgProvider = KtgContext.Provider
export const useKtg: () => KtgClient = () => mustBe(useContext(KtgContext))
