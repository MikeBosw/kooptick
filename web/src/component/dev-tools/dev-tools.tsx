import React from "react"
import { useKooptianMaybe } from "../../lib/auth/auth-context"

const DevToolsSignedIn: React.FunctionComponent = () => {
  return <span />
}

const DevTools: React.FunctionComponent = () => {
  const kooptian = useKooptianMaybe()
  if (!kooptian) {
    return <span />
  }
  return <DevToolsSignedIn />
}

export default DevTools
