import React from "react"
import { useImportSummaryStream } from "../../lib/data/integration-ops"
import { useRouter } from "next/router"
import { IntegrationStartView } from "./integration-start-view"
import { IntegrationAwaitView } from "./integration-await-view"
import { IntegrationVerifyView } from "./integration-verify-view"
import { IntegrationAccountingView } from "./integration-accounting-view"
import { useLoadingEffect } from "../../lib/loading/loading-context"
import Gv from "../grid/gv"
import { IntegrationWaitlistView } from "./integration-waitlist-view"
import { useKooptianAttributes, useKooptianPrefs } from "../../lib/data/kooptian-ops"

const makeFakeKey = (length: number): string => {
  let result = ""
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  const charactersLength = characters.length
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength))
  }
  return result
}

const fakeKey = makeFakeKey(16)
const fakeUid = "44f98446-0eb7-41c0-9909-2e0e3ef78ba8"

// optimistic ktg updates are not working for some reason so we cache this at page level for now
let startedImport = false

const IntegrationView: React.FunctionComponent = () => {
  const { loading } = useImportSummaryStream()
  const router = useRouter()
  const { pid } = router.query
  const { data: attributes } = useKooptianAttributes()
  useLoadingEffect("integration-view", { loading, loadingPid: !pid })
  if (attributes?.waitlisted) {
    return (
      <Gv>
        <IntegrationWaitlistView />
      </Gv>
    )
  }
  return (
    <Gv>
      {pid === "start" && (
        <IntegrationStartView
          fakeKey={fakeKey}
          fakeUid={fakeUid}
          onStart={() => {
            startedImport = true
          }}
        />
      )}
      {pid === "await" && <IntegrationAwaitView beganImport={startedImport} />}
      {pid === "verify" && <IntegrationVerifyView />}
      {pid === "accounting" && <IntegrationAccountingView onboarding />}
    </Gv>
  )
}

export default IntegrationView
