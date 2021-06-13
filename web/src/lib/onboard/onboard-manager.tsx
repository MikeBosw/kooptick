import React, { useEffect } from "react"
import gql from "graphql-tag"
import { useStream } from "../data/data-ops"
import { InitImportEverSucceededQuery } from "../../generated/graphql"
import Arrays from "../arrays"
import { Onboarded } from "./onboarded"
import { KtgResult } from "../ktg/ktg"

Arrays.extend()

const INIT_EVER_IMPORTED = gql`
  query InitImportEverSucceeded($username: String!) {
    import_request(
      where: { kooptian: { username: { _eq: $username } }, ever_succeeded: { _eq: true } }
    ) {
      ever_succeeded
    }
  }
`

const STREAM_EVER_IMPORTED = gql`
  subscription StreamImportEverSucceeded($username: String!) {
    import_request(
      where: { kooptian: { username: { _eq: $username } }, ever_succeeded: { _eq: true } }
    ) {
      ever_succeeded
    }
  }
`

const useOnboardedStream = (): KtgResult<"onboarded" | "new" | undefined> =>
  useStream<InitImportEverSucceededQuery, "onboarded" | "new" | undefined>(
    "import_ever_succeeded",
    INIT_EVER_IMPORTED,
    STREAM_EVER_IMPORTED,
    (data) => {
      const everSucceeded = data.import_request.first()?.ever_succeeded
      if (everSucceeded !== true && everSucceeded !== false) {
        return undefined
      }
      return everSucceeded ? "onboarded" : "new"
    }
  )

export const OnboardManager: React.FunctionComponent = () => {
  const { data } = useOnboardedStream()
  useEffect(() => {
    if (data === "onboarded") {
      console.log("marking kooptian as onboarded for faster landing page load")
      Onboarded.mark()
    } else if (data === "new") {
      if (Onboarded.getHint() === "onboarded") {
        console.log("kooptian previously marked as onboarded has not in fact been onboarded")
        Onboarded.unmark()
      } else {
        console.log("not marking kooptian as onboarded because they haven't been")
      }
    } else {
      console.log("kooptian's onboardedness is unclear:", { data })
    }
  }, [data])
  return <span />
}
