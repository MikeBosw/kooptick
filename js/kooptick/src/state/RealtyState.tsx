import React from 'react'
import { Realty } from '../services/realtor'

export type RealtyState = {
  readonly realties: ReadonlyArray<Realty>
  readonly loaded: boolean
}

export const defaultRealtyState: () => RealtyState = () => ({
  realties: [],
  loaded: false
})

export const RealtyContext: React.Context<RealtyState> = React.createContext(defaultRealtyState())
export const RealtyProvider = RealtyContext.Provider
export const RealtyConsumer = RealtyContext.Consumer
