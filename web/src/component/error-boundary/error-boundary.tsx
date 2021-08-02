import React, { ErrorInfo, ReactNode } from "react"
import Gv from "../grid/gv"
import { Typography } from "@material-ui/core"
import { gql } from "@apollo/client"
import {
  InsertKooptianAlertMutation,
  InsertKooptianAlertMutationVariables,
} from "../../generated/graphql"
import Gh from "../grid/gh"
import { KtgClient } from "../../lib/ktg/ktg"
import Kooptian from "../../entity/kooptian"

const INSERT_KOOPTIAN_ALERT = gql`
  mutation InsertKooptianAlert($alert: kooptian_event_insert_input!) {
    insert_kooptian_event_one(object: $alert) {
      id
    }
  }
`

interface Props {
  ktg?: KtgClient
  kooptian?: Kooptian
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
    const { ktg, kooptian } = this.props
    this.setState({ error })
    if (!ktg || !kooptian) {
      return
    }
    const { message, stack, name } = error
    ktg
      .mutate<InsertKooptianAlertMutation, InsertKooptianAlertMutationVariables>({
        mutation: INSERT_KOOPTIAN_ALERT,
        variables: {
          alert: {
            kooptian_id: kooptian.id,
            topic: `an uncaught error has broken the UI for ${kooptian.email}`,
            detail: JSON.stringify({ name, message, stack, reactInfo: errorInfo }),
            severity: 3,
            when_observed: new Date().toISOString(),
          },
        },
      })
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
