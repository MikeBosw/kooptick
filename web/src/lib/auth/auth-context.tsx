import React, { useContext } from "react"
import { AuthState } from "./auth"
import { mustBe } from "../nulls"
import Kooptian from "../../entity/kooptian"

const noAuth = (): AuthState | undefined => {
  return undefined
}

export const AuthContext: React.Context<AuthState | undefined> = React.createContext(noAuth())
export const AuthProvider = AuthContext.Provider
export const useAuth: () => AuthState = () => mustBe(useContext(AuthContext))
export const useKooptian: () => Kooptian | undefined = () =>
  mustBe(useContext(AuthContext)).kooptian
