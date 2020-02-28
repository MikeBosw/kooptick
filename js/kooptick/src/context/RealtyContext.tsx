import React from 'react'
import { Booking, Realty } from '../services/realtor'

export type RealtyState = {
  readonly realties: ReadonlyArray<Realty>
  readonly bookingsForOneRealty: ReadonlyArray<Booking>
  readonly realtiesLoaded: boolean
  readonly bookingsForOneRealtyLoaded: boolean
}

export const defaultRealtyState: () => RealtyState = () => ({
  realties: [],
  realtiesLoaded: false,
  bookingsForOneRealty: [],
  bookingsForOneRealtyLoaded: false
})

export const RealtyContext: React.Context<RealtyState> = React.createContext(defaultRealtyState())
export const RealtyProvider = RealtyContext.Provider
export const RealtyConsumer = RealtyContext.Consumer
