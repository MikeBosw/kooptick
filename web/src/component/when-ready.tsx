import React, { ReactElement } from "react"
import ErrorText from "./error-text"
import { Box, CircularProgress, Typography } from "@material-ui/core"
import Gv from "./grid/gv"
import Gh from "./grid/gh"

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
  const loadingText = (loading && (text || "Loading")) || undefined
  return (
    <span className={className}>
      {loadingText && (
        <Gv>
          <Gh>
            <CircularProgress variant="indeterminate" />
          </Gh>
          <Gh>
            <Typography variant="h6" component="div" color="secondary">
              {loadingText}
            </Typography>
          </Gh>
        </Gv>
      )}
      <div style={loading ? { display: "none" } : {}}>{children}</div>
    </span>
  )
}

export default WhenReady
