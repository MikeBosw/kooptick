import React, { useState } from "react"
import { Card, CardContent, CardHeader } from "@mui/material"
import ContainedTextButton from "../../contained-text-button"
import Gv from "../../grid/gv"
import { useAlerts } from "../../../lib/alerts/alerts-context"
import { useKooptianPrefs } from "../../../lib/data/kooptian-ops"

const DevToolsView: React.FunctionComponent = () => {
  const { alerter } = useAlerts()
  const { data: prefs } = useKooptianPrefs()
  const [foo, setFoo] = useState<{ bar: number } | undefined>({ bar: 5 })
  const throwError = () => {
    setFoo(undefined)
  }
  const raiseUserAlert = () => {
    alerter.tellKooptian("This is a user alert")
  }
  console.log("prefs", { prefs })
  return (
    <Card>
      <CardHeader title={"Dev Tools"} />
      <CardContent>
        <Gv>
          <ContainedTextButton onClick={throwError}>Throw Error</ContainedTextButton>
          <ContainedTextButton onClick={raiseUserAlert}>Raise User Alert</ContainedTextButton>
          <span id={`${(foo as unknown as { bar: number }).bar}`} />
          {`Git commit hash: ${process.env.NEXT_PUBLIC_BUILD_ID}`}
          {`Git pulled last: ${process.env.NEXT_PUBLIC_BUILD_PULL_MS}`}
        </Gv>
      </CardContent>
    </Card>
  )
}

export default DevToolsView
