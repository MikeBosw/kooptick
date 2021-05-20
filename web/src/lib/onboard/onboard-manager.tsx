import React from "react"
import gql from "graphql-tag"
import { useStream } from "../data/data-ops"
import { InitImportEverSucceededQuery } from "../../generated/graphql"
import Arrays from "../arrays"
import { Onboarded } from "./onboarded"

Arrays.extend()

const INIT_EVER_IMPORTED = gql`
  query InitImportEverSucceeded($username: String!) {
    import_request(where: { kooptian: { username: { _eq: $username } } }) {
      ever_succeeded
    }
  }
`

const STREAM_EVER_IMPORTED = gql`
  subscription StreamImportEverSucceeded($username: String!) {
    import_request(where: { kooptian: { username: { _eq: $username } } }) {
      ever_succeeded
    }
  }
`

export const OnboardManager: React.FunctionComponent = () => {
  const { data } = useStream<InitImportEverSucceededQuery, "yes" | "no" | undefined>(
    "import-ever-succeeded",
    INIT_EVER_IMPORTED,
    STREAM_EVER_IMPORTED,
    (data) => {
      const everSucceeded = data.import_request.first()?.ever_succeeded
      if (everSucceeded !== true && everSucceeded !== false) {
        return undefined
      }
      return everSucceeded ? "yes" : "no"
    }
  )
  if (data === "yes") {
    if (Onboarded.getHint() !== "onboarded") {
      console.log("marking kooptian as onboarded for faster landing page load")
      Onboarded.mark()
    }
  }
  return <span />
}
