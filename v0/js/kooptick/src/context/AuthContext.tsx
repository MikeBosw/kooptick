import React from 'react'
import { UserInfo } from '../services/auth'

export type AuthState = {
  readonly userInfo?: UserInfo
  readonly userStatus: 'anonymous' | 'pending' | 'authenticated'
}

export const defaultAuthState: () => AuthState = () => ({
  userStatus: 'anonymous'
})

export const AuthContext: React.Context<AuthState> = React.createContext(defaultAuthState())
export const AuthProvider = AuthContext.Provider
export const AuthConsumer = AuthContext.Consumer
