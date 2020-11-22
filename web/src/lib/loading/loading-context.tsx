import React, { useContext, useEffect } from "react"
import { be } from "../nulls"

const noLoadingContext = (): LoadingState | undefined => {
  return undefined
}

export type LoadingState = {
  readonly loading: boolean
  readonly setLoading: (key: string, loading: boolean) => void
}

export const LoadingContext: React.Context<LoadingState | undefined> = React.createContext(
  noLoadingContext()
)

export const LoadingProvider = LoadingContext.Provider

export const useLoadingGate: () => LoadingState = () => be(useContext(LoadingContext))

export const useLoadingEffect = (
  key: string,
  isLoading: boolean,
  vars: Array<unknown>
): boolean => {
  const { loading: wasLoading, setLoading } = useLoadingGate()
  useEffect(() => {
    if (isLoading !== wasLoading) {
      console.log(`isLoading(${key}): ${wasLoading} -> ${isLoading}`)
    }
    setLoading("key", isLoading)
    return () => setLoading("integration-accounting-view", false)
  }, vars)
  return isLoading
}
