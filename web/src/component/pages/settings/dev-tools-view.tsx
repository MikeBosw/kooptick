import React, { useState } from "react"
import { Card, CardContent, CardHeader } from "@material-ui/core"
import ContainedTextButton from "../../contained-text-button"
import Gv from "../../grid/gv"

const DevToolsView: React.FunctionComponent = () => {
  const [foo, setFoo] = useState<{ bar: number } | undefined>({ bar: 5 })
  const throwError = () => {
    setFoo(undefined)
  }
  return (
    <Card>
      <CardHeader title={"Dev Tools"} />
      <CardContent>
        <Gv>
          <ContainedTextButton onClick={throwError}>Throw Error</ContainedTextButton>
          <span id={`${(foo as unknown as { bar: number }).bar}`} />
          {`Git commit hash: ${process.env.NEXT_PUBLIC_BUILD_ID}`}
        </Gv>
      </CardContent>
    </Card>
  )
}

export default DevToolsView
