import React, { ReactElement } from "react"
import ErrorText from "./error-text"

const WhenReady: React.FunctionComponent<{
  error?: Error
  loading: boolean
  text?: string
  children: ReactElement | string | string[]
  className?: string
}> = ({ error, loading, text, children, className }) => {
  if (error) {
    return (
      <span className={className}>
        <ErrorText errorKey={"integration-setup-failure"} error={error}>
          There was an error loading your account.
        </ErrorText>
      </span>
    )
  }
  return (
    <span className={className}>
      {(loading && (text || "Your account is now loading.")) || undefined}
      <span style={loading ? { display: "none!" } : {}}>{children}</span>
    </span>
  )
}

export default WhenReady
