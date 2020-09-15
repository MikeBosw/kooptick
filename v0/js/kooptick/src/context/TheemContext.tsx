import React from 'react'
import { Theme } from '@material-ui/core'

const defaultTheme: () => any = () => {
  return null
}

export const TheemContext: React.Context<Theme> = React.createContext(defaultTheme())
export const TheemProvider = TheemContext.Provider
