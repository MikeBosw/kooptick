import React, { useContext } from "react"
import { AuthState } from "./auth"
import { be } from "../nulls"
import Kooptian from "../../entity/kooptian"

const noAuth = (): AuthState | undefined => {
  return undefined
}

export const AuthContext: React.Context<AuthState | undefined> = React.createContext(noAuth())
export const AuthProvider = AuthContext.Provider
export const useAuth: () => AuthState = () => be(useContext(AuthContext))
export const useKooptian: () => Kooptian = () =>
  be(useContext(AuthContext)?.kooptian, "not logged in")
export const useKooptianMaybe: () => Kooptian | undefined = () => useContext(AuthContext)?.kooptian
