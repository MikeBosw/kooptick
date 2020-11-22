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
  const { setLoading } = useLoadingGate()
  useEffect(() => {
    console.log("isLoading:", key, isLoading)
    setLoading("key", isLoading)
    return () => setLoading("integration-accounting-view", false)
  }, vars)
  return isLoading
}
