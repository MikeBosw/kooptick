import { createContext, useContext } from "react"

const DEFAULT_VALUE = { isPageUnloading: false }

const PageContext = createContext(DEFAULT_VALUE)

export const PageContextProvider = PageContext.Provider

export const usePageContext = (): typeof DEFAULT_VALUE => useContext(PageContext)
