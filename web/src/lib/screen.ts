import { Theme, useTheme } from "@mui/material"
import { useEffect, useState } from "react"
import { Env } from "./env/env"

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

if (Env.browser) {
  window.addEventListener("resize", handleResizeGlobal)
}

export type HorizontalScale = "cramped" | "narrow" | "medium" | "wide"

export const useHorizontalScale = (): HorizontalScale => {
  const theme = useTheme()
  const [scale, setScale] = useState(getHorizontalScale(theme))
  useEffect(() => {
    const callbackId = getCallbackId()
    let didDismount = false
    function handleResize() {
      if (didDismount) {
        return
      }
      const scale = getHorizontalScale(theme)
      setScale(scale)
    }
    callbacks.set(callbackId, handleResize)
    handleResize()
    return () => {
      callbacks.delete(callbackId)
      didDismount = true
    }
  })
  return scale
}

export const useIsCramped = (): boolean => {
  return useHorizontalScale() === "cramped"
}

export const useIsNarrow = (): boolean => {
  return useHorizontalScale() === "narrow"
}

export const useIsWide = (): boolean => {
  return useHorizontalScale() === "wide"
}

const getHorizontalScale = (theme: Theme): HorizontalScale => {
  if (!Env.browser) {
    return "medium"
  }
  const width = Math.max(document.documentElement.clientWidth, window.innerWidth || 0)
  console.log("theme.spacing(60)=", { spacing60: theme.spacing(60) })
  if (width < Number.parseFloat(theme.spacing(60))) {
    return "cramped"
  } else if (width < Number.parseFloat(theme.spacing(90))) {
    return "narrow"
  } else if (width < Number.parseFloat(theme.spacing(120))) {
    return "medium"
  } else {
    return "wide"
  }
}
