import React from "react"
import { useImportStream } from "../../lib/data/integration-ops"
import { useRouter } from "next/router"
import WhenReady from "../when-ready"
import { IntegrationStartView } from "./integration-start-view"
import { IntegrationAwaitView } from "./integration-await-view"
import { IntegrationVerifyView } from "./integration-verify-view"
import { IntegrationAccountingView } from "./integration-accounting-view"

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

// optimistic ktg updates are not working for some reason so we cache this at page level for now
let startedImport = false

const IntegrationView: React.FunctionComponent = () => {
  const { loading, error } = useImportStream()
  const router = useRouter()
  const { pid } = router.query
  return (
    <WhenReady loading={loading || !pid} error={error}>
      <span>
        {pid === "start" && (
          <IntegrationStartView
            fakeKey={fakeKey}
            onStart={() => {
              startedImport = true
            }}
          />
        )}
        {pid === "await" && <IntegrationAwaitView beganImport={startedImport} />}
        {pid === "verify" && <IntegrationVerifyView />}
        {pid === "accounting" && <IntegrationAccountingView />}
      </span>
    </WhenReady>
  )
}

export default IntegrationView
