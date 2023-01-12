import React from "react"
import Layout from "../../component/layout"
import { Card, CardContent, TextField } from "@material-ui/core"
import Gv from "../../component/grid/gv"
import ContainedTextButton from "../../component/contained-text-button"
import Gh from "../../component/grid/gh"

const ERR_ALPHA = "Pas un nombre"
const ERR_MAX = "Doit être moins de 25"
const ERR_MIN = "Doit être au moins 0"
const NON_ERR = "Ah ouais quand même"
const VIDE = " "

function validate(text: string): { message: string; isError: boolean } {
  if (!text.trim()) {
    return { message: VIDE, isError: false }
  }
  if (isNaN(Number(text))) {
    return { message: ERR_ALPHA, isError: true }
  } else if (Number(text) >= 25) {
    return { message: ERR_MAX, isError: true }
  } else if (Number(text) < 0) {
    return { message: ERR_MIN, isError: true }
  }
  return { message: NON_ERR, isError: false }
}

const Hello: React.FunctionComponent = () => {
  const [elevation, setElevation] = React.useState(0)
  const [text, setText] = React.useState("")
  const { message, isError } = validate(text)
  return (
    <Layout restricted={false}>
      <Card elevation={elevation}>
        <CardContent>
          <Gv>
            <Gh>Hello, Laure!</Gh>
            <TextField
              autoFocus={true}
              value={text}
              error={isError}
              onChange={(e) => setText(e.target.value)}
              helperText={message}
            ></TextField>
            <Gh>
              <ContainedTextButton
                disabled={isError || !text.trim()}
                onClick={() => {
                  setElevation(parseInt(text))
                }}
              >
                Clique Moi
              </ContainedTextButton>
            </Gh>
          </Gv>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default Hello
