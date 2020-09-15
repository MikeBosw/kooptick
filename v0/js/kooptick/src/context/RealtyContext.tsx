import React from 'react'
import { Realty } from '../services/realtor'
import { Booking } from '../entity/realty/Booking'

export type RealtyState = {
  readonly realties: ReadonlyArray<Realty>
  readonly bookingsForOneQuery: ReadonlyArray<Booking>
  readonly realtiesLoaded: boolean
  readonly bookingsForOneQueryLoaded: boolean
}

export const defaultRealtyState: () => RealtyState = () => ({
  realties: [],
  realtiesLoaded: false,
  bookingsForOneQuery: [],
  bookingsForOneQueryLoaded: false
})

export const RealtyContext: React.Context<RealtyState> = React.createContext(defaultRealtyState())
export const RealtyProvider = RealtyContext.Provider
export const RealtyConsumer = RealtyContext.Consumer
