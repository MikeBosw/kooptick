import React, { useContext } from "react"
import { ValuationStore } from "./valuation-store"
import { be } from "../../nulls"

const noStore = (): ValuationStore | undefined => undefined
export const ValuationStoreContext = React.createContext(noStore())
export const ValuationStoreProvider: React.FunctionComponent = ({ children }) => {
  return (
    <ValuationStoreContext.Provider value={new ValuationStore()}>
      {children}
    </ValuationStoreContext.Provider>
  )
}
export const useValuationStore = (): ValuationStore => be(useContext(ValuationStoreContext))
