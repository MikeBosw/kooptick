import React, { ErrorInfo, ReactNode, useEffect, useState } from "react"
import Gv from "../grid/gv"
import { Typography } from "@material-ui/core"
import Gh from "../grid/gh"
import { useSendError } from "../../lib/data/alert-ops"

interface Props {
  children: ReactNode
}

type Caught = { error: Error; errorInfo: ErrorInfo }

type State = (Caught & { hasError: true }) | { hasError?: false }

const ErrorBoundaryFunctional: React.FunctionComponent<{ caught: Caught }> = ({
  caught: { error, errorInfo },
}) => {
  const [reported, setReported] = useState<"success" | "failure" | undefined>()
  const sendError = useSendError()
  useEffect(() => {
    if (reported || !sendError) {
      return
    }
    sendError(error, errorInfo)
      .then(() => setReported("success"))
      .catch((e) => {
        console.error("failed to report error", e)
        setReported("failure")
      })
  }, [reported, sendError])
  const { message, stack, name } = error
  const reportPendingOrOk = !reported || reported === "success"
  return (
    <Gv spread>
      <p />
      <Gh>
        <Typography variant={"h4"}>Sorry! Something went wrong.</Typography>
      </Gh>
      {reportPendingOrOk && <p />}
      {reportPendingOrOk && (
        <Gh>
          <Typography variant={"h5"}>
            {!reported ? "Notifying Kooptick support..." : "Kooptick has been notified."}
          </Typography>
        </Gh>
      )}
      <p />
      <Gh>
        {reported !== "failure" ? (
          <Typography>If the problem keeps happening, please email help@kooptick.com.</Typography>
        ) : (
          <Typography>Please email the following info to help@kooptick.com.</Typography>
        )}
      </Gh>
      {reported === "failure" && <p />}
      {reported === "failure" && (
        <Gh>
          <Typography>It looks crazy, but it helps us get to the bottom of the issue.</Typography>
        </Gh>
      )}
      {reported === "failure" && <p />}
      {reported === "failure" && (
        <Gh>
          <Typography variant={"caption"}>{JSON.stringify({ message, name, stack })}</Typography>
        </Gh>
      )}
    </Gv>
  )
}

export default class ErrorBoundaryClassic extends React.Component<Props, State> {
  state: State = {}

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Here is where we are told by React that there was an error. Do something with it.
    this.setState({
      error,
      errorInfo,
      hasError: true,
    })
    console.log("error passed to KooptickErrorBoundary by React")
  }

  render(): ReactNode {
    const { hasError } = this.state
    const { children } = this.props
    if (!hasError) {
      return children
    }
    const { error, errorInfo } = this.state
    return <ErrorBoundaryFunctional caught={{ error, errorInfo }} />
  }
}
