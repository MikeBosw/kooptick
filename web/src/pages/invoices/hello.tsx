import React, { useEffect, useState } from "react"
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
  } else if (Number(text) == 42) {
    return { message: NON_ERR, isError: false }
  } else if (Number(text) >= 25) {
    return { message: ERR_MAX, isError: true }
  } else if (Number(text) < 0) {
    return { message: ERR_MIN, isError: true }
  }
  return { message: NON_ERR, isError: false }
}

const FULL_TEXT = `
Laure by the theatre was walking at night
But was startled by something and cried out in fright
So I by her side jumped as high as a kite
"What was it?" she said. "And are you alright?"
`

const Hello: React.FunctionComponent = () => {
  const [elevation, setElevation] = useState(0)
  const [text, setText] = useState("")
  const [meaningful, setMeaningful] = useState(false)
  const { message, isError } = validate(text)
  const [instructions, setInstructions] = useState("")
  useEffect(() => {
    if (!meaningful) {
      return
    }
    setTimeout(() => {
      if (instructions.length >= FULL_TEXT.length) {
        return
      }
      setInstructions(FULL_TEXT.slice(0, instructions.length + 1))
    }, Math.random() * 25 + 25)
  }, [meaningful, instructions])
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
                  const number = parseInt(text)
                  if (number === 42) {
                    setMeaningful(true)
                  }
                  setElevation(number)
                }}
              >
                Clique Moi
              </ContainedTextButton>
            </Gh>
            <pre>{instructions}</pre>
          </Gv>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default Hello
