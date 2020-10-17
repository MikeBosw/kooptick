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
  if (loading) {
    return <span className={className}>{text || "Your account is now loading."}</span>
  }
  return <span className={className}>{children}</span>
}

export default WhenReady
