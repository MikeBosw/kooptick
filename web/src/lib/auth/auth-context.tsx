import React, { useContext } from "react"
import { AuthState } from "./auth"
import { mustBe } from "../nulls"

const noAuth = (): AuthState | undefined => {
  return undefined
}

export const AuthContext: React.Context<AuthState | undefined> = React.createContext(noAuth())
export const AuthProvider = AuthContext.Provider
export const useAuth: () => AuthState = () => mustBe(useContext(AuthContext))
