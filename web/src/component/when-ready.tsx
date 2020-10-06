import React, { ReactElement } from "react"
import ErrorText from "./error-text"

const WhenReady: React.FunctionComponent<{
  error?: Error
  loading: boolean
  children: ReactElement | string
}> = ({ error, loading, children }) => {
  if (error) {
    return (
      <ErrorText errorKey={"integration-setup-failure"} error={error}>
        There was an error loading your account.
      </ErrorText>
    )
  }
  if (loading) {
    return <p>Your account is now loading.</p>
  }
  return <span>{children}</span>
}

export default WhenReady
