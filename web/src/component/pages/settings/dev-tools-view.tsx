import React, { useState } from "react"
import { Card, CardContent, CardHeader } from "@material-ui/core"
import ContainedTextButton from "../../contained-text-button"

const DevToolsView: React.FunctionComponent = () => {
  const [foo, setFoo] = useState<{ bar: number } | undefined>({ bar: 5 })
  const throwError = () => {
    setFoo(undefined)
  }
  return (
    <Card>
      <CardHeader title={"Dev Tools"} />
      <CardContent>
        <ContainedTextButton onClick={throwError}>Throw Error</ContainedTextButton>
        <span id={`${(foo as unknown as { bar: number }).bar}`} />
      </CardContent>
    </Card>
  )
}

export default DevToolsView
