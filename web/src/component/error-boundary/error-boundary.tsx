import React, { ErrorInfo, ReactNode } from "react"
import Gv from "../grid/gv"
import { Typography } from "@material-ui/core"
import Gh from "../grid/gh"
import { sendErrorAlert } from "../../lib/data/alert-ops"

interface Props {
  children: ReactNode
}

interface State {
  readonly error?: Error
  readonly reported?: "success" | "failure"
}

export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = {}

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Here is where we are told by React that there was an error. Do something with it.
    this.setState({ error })
    sendErrorAlert(error, errorInfo)
      .then(() => {
        this.setState({ reported: "success" })
      })
      .catch((e) => {
        console.error("failed to report error:", e)
        this.setState({ reported: "failure" })
      })
  }

  render(): ReactNode {
    const { error, reported } = this.state
    const { children } = this.props
    if (error === undefined) {
      return children
    }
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
}
