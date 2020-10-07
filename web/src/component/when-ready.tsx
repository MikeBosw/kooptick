import React, { ReactElement } from "react"
import ErrorText from "./error-text"

const WhenReady: React.FunctionComponent<{
  error?: Error
  loading: boolean
  text?: string
  children: ReactElement | string | string[]
}> = ({ error, loading, text, children }) => {
  if (error) {
    return (
      <ErrorText errorKey={"integration-setup-failure"} error={error}>
        There was an error loading your account.
      </ErrorText>
    )
  }
  if (loading) {
    return <span>{text || "Your account is now loading."}</span>
  }
  return <span>{children}</span>
}

export default WhenReady
