import { Theme, useTheme } from "@material-ui/core"
import { useEffect, useState } from "react"

const getCallbackId: () => number = (() => {
  let nextId = 0
  return (): number => {
    nextId += 1
    return nextId
  }
})()

const callbacks: Map<number, () => void> = new Map()

const handleResizeGlobal = () => {
  Array.from(callbacks.values()).forEach((callback) => callback())
}

if (process.browser) {
  window.addEventListener("resize", handleResizeGlobal)
}

export const useCramped = (): boolean => {
  const theme = useTheme()
  const [cramped, setCramped] = useState(isCramped(theme))
  useEffect(() => {
    const callbackId = getCallbackId()
    let didDismount = false
    function handleResize() {
      if (didDismount) {
        return
      }
      const cramped = isCramped(theme)
      console.log("setting cramped to", cramped)
      setCramped(cramped)
    }
    callbacks.set(callbackId, handleResize)
    handleResize()
    return () => {
      callbacks.delete(callbackId)
      didDismount = true
    }
  })
  return cramped
}

const isCramped = (theme: Theme) => {
  if (!process.browser) {
    return false
  }
  return (
    Math.max(document.documentElement.clientWidth, window.innerWidth || 0) < theme.spacing() * 60
  )
}
