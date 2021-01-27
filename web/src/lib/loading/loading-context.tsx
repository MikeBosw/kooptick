import React, { useContext, useEffect } from "react"
import { be } from "../nulls"

const noLoadingContext = (): LoadingState | undefined => {
  return undefined
}

export type LoadingState = {
  readonly loading: { readonly fullScreen: boolean; readonly overlay: boolean }
  readonly setLoading: (key: string, loading: boolean, details?: unknown) => void
  readonly setLoadingOverlay: (key: string, loading: boolean, details?: unknown) => void
}

export const LoadingContext: React.Context<LoadingState | undefined> = React.createContext(
  noLoadingContext()
)

export const LoadingProvider = LoadingContext.Provider

export const useLoadingGate = (): LoadingState => be(useContext(LoadingContext))

export const useLoadingEffectFrom = (key: string, anythingLoading: Array<unknown>): boolean => {
  return useLoadingEffect(key, !!anythingLoading.find((v) => !!v), anythingLoading)
}

export const useLoadingEffect = (
  key: string,
  isLoading: boolean,
  vars: Array<unknown>
): boolean => {
  const { setLoading } = useLoadingGate()
  useEffect(() => {
    setLoading(key, isLoading, vars)
    return () => setLoading(key, false)
  }, vars)
  return isLoading
}
export const useLoadingOverlayEffect = (
  key: string,
  isLoading: boolean,
  vars: Array<unknown>
): boolean => {
  const { setLoadingOverlay } = useLoadingGate()
  useEffect(() => {
    setLoadingOverlay(key, isLoading, vars)
    return () => setLoadingOverlay(key, false)
  }, vars)
  return isLoading
}
