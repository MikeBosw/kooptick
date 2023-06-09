import React, { useEffect, useState } from "react"
import gql from "graphql-tag"
import { useStream } from "../data/data-ops"
import { InitImportEverSucceededQuery } from "../../generated/graphql"
import Arrays from "../arrays"
import { Onboarded } from "./onboarded"
import { KtgResult } from "../ktg/ktg"
import router, { useRouter } from "next/router"
import { Routes } from "../route/route"
import { useAuth } from "../auth/auth-context"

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
    {
      reify: (data) => {
        const everSucceeded = !!data.import_request.first()
        if (!everSucceeded && everSucceeded) {
          return undefined
        }
        return everSucceeded ? "onboarded" : "new"
      },
    },
    undefined
  )

export const OnboardManager: React.FunctionComponent = () => {
  const { data } = useOnboardedStream()
  const { auth } = useAuth()
  const { route } = useRouter()
  const [redirected, setRedirected] = useState(false)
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
      if (auth.getHint() === "signed-in" && !redirected) {
        setRedirected(true)
        if (route.indexOf("/onboard") < 0 && route.indexOf("/pricing") < 0) {
          Routes.go(router, "/onboard/await", "non-click")
            .then(() => console.log("(_onboard-manager) went from landing page to /onboard/await"))
            .catch((error) =>
              console.error("(_onboard-manager) failed to reach /onboard/await from landing", error)
            )
        }
      }
    } else {
      console.log("kooptian's onboardedness is unclear:", { data })
    }
  }, [data])
  return <span />
}
