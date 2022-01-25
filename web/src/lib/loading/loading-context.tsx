import React, { useContext, useEffect } from "react"
import { be } from "../nulls"

const noLoadingContext = (): LoadingState | undefined => {
  return undefined
}

export type ThingsLoading = { [k in string]: boolean }

export type LoadingState = {
  readonly loading: { readonly fullScreen: boolean; readonly overlay: boolean }
  readonly setLoading: (key: string, loading: ThingsLoading) => void
  readonly setLoadingOverlay: (key: string, loading: ThingsLoading) => void
}

export const LoadingContext: React.Context<LoadingState | undefined> = React.createContext(
  noLoadingContext()
)

export const LoadingProvider = LoadingContext.Provider

export const useLoadingGate = (): LoadingState => be(useContext(LoadingContext))

export const useLoadingEffectFrom = (key: string, loading: ThingsLoading): void => {
  useLoadingEffect(key, loading)
}

export const useLoadingEffect = (key: string, loading: ThingsLoading): void => {
  const { setLoading } = useLoadingGate()
  useEffect(() => {
    setLoading(key, loading)
    return () => setLoading(key, {})
  }, Object.values(loading))
}

export const useLoadingOverlayEffect = (key: string, loading: ThingsLoading): void => {
  const { setLoadingOverlay } = useLoadingGate()
  useEffect(() => {
    setLoadingOverlay(key, loading)
    return () => setLoadingOverlay(key, {})
  }, Object.values(loading))
}
