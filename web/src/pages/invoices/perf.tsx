import React, { useContext, useEffect, useMemo, useState } from "react"
import Layout from "../../component/layout"
import Gv from "../../component/grid/gv"
import ContainedTextButton from "../../component/contained-text-button"
import Gh from "../../component/grid/gh"
import { Collapse } from "@material-ui/core"

const mounts: Map<string, number> = new Map()

const Memo: React.FunctionComponent<{ data: { foo: number }; exceptEvery: number }> = ({
  data,
  exceptEvery,
}) => {
  const [, setIgnored] = useState(0)
  useEffect(() => {
    const newValue = (mounts.get(`memo-${data.foo}`) || 0) + 1
    mounts.set(`memo-${data.foo}`, newValue)
    const interval = setInterval(() => {
      setIgnored(newValue)
    }, 200)
    return () => clearInterval(interval)
  })
  const content = `Memo #${data.foo} v${`${mounts.get(`memo-${data.foo}`) || 0}`.padStart(
    4,
    "0"
  )}: ${tag()}`
  const memoized = useMemo(() => {
    return <div>{content}</div>
  }, [data.foo])
  if (data.foo % exceptEvery !== 0) {
    return memoized
  } else {
    return <div>{content}</div>
  }
}

function tag() {
  return `${Math.random()}`.padEnd(20, "0")
}

const Tag: React.FunctionComponent = () => {
  return <span>{tag()}</span>
}

const MemoTests: React.FunctionComponent<{ value: string }> = () => {
  const random = useMemo(() => {
    return <div>{tag()}</div>
  }, [])
  const [count, setCount] = useState(1)
  const [todos, setTodos] = useState([{ foo: 1 }])
  const [steps, setSteps] = useState(1)
  useEffect(() => {
    const interval = setInterval(() => {
      setSteps(steps + 1)
    }, 500)
    return () => clearInterval(interval)
  })

  return (
    <Layout restricted>
      <Collapse in={steps % 16 === 0}>Intermission</Collapse>
      <Collapse in={steps % 16 !== 0}>
        <Gv spacious right>
          <div>Context</div>
          <Gh right>
            <div>{useContext(VolatileContext)}</div>
          </Gh>
          <div>Normal</div>
          <Gh right>
            <div>{tag()}</div>
          </Gh>
          <div>Normal Nested</div>
          <Gh right>
            <div>
              <Tag />
            </div>
          </Gh>
          <div>Memoized</div>
          <Gh right>{random}</Gh>
          <Gh>
            <ContainedTextButton
              onClick={() => {
                setTodos(todos.concat({ foo: count + 1 }))
                setCount(count + 1)
              }}
            >
              Update
            </ContainedTextButton>
          </Gh>
          <div
            id="todos"
            style={{
              height: "60vh",
              overflowY: "scroll",
            }}
          >
            <div style={{ overflowY: "hidden" }}>
              {todos.map((todo) => (
                <Memo key={todo.foo} data={todo} exceptEvery={5} />
              ))}
            </div>
          </div>
        </Gv>
      </Collapse>
    </Layout>
  )
}

const VolatileContext = React.createContext(tag())

const Perf: React.FunctionComponent = () => {
  const [value, setValue] = useState("")
  const [context, setContext] = useState("")
  useEffect(() => {
    const interval = setInterval(() => {
      setValue(tag())
      setContext(tag())
    }, 500)
    return () => clearInterval(interval)
  })
  return (
    <VolatileContext.Provider value={context}>
      {(() => (
        <MemoTests value={value} />
      ))()}
    </VolatileContext.Provider>
  )
}

export default Perf
