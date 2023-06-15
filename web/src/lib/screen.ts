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

export const useHorizontalSize = (): { scale: HorizontalScale; widthInPx: number } => {
  const theme = useTheme()
  const initial = getHorizontalSize(theme)
  const [scale, setScale] = useState(initial.scale)
  const [widthInPx, setWidthInPx] = useState(initial.widthInPx)
  useEffect(() => {
    const callbackId = getCallbackId()
    let didDismount = false
    function handleResize() {
      if (didDismount) {
        return
      }
      const { scale, widthInPx } = getHorizontalSize(theme)
      setScale(scale)
      setWidthInPx(widthInPx)
    }
    callbacks.set(callbackId, handleResize)
    handleResize()
    return () => {
      callbacks.delete(callbackId)
      didDismount = true
    }
  })
  return { scale, widthInPx }
}

export const useIsCramped = (): boolean => {
  return useHorizontalSize().scale === "cramped"
}

export const useIsNarrow = (): boolean => {
  return useHorizontalSize().scale === "narrow"
}

export const useIsWide = (): boolean => {
  return useHorizontalSize().scale === "wide"
}

const getHorizontalSize = (theme: Theme): { scale: HorizontalScale; widthInPx: number } => {
  if (!Env.browser) {
    return { scale: "medium", widthInPx: 1024 }
  }
  const widthInPx = Math.max(document.documentElement.clientWidth, window.innerWidth || 0)
  const getHorizontalScaleImpl = (): HorizontalScale => {
    const fromPx = (width: string): number => {
      return Number(width.replace("px", ""))
    }
    if (widthInPx < fromPx(theme.spacing(60))) {
      return "cramped"
    } else if (widthInPx < fromPx(theme.spacing(90))) {
      return "narrow"
    } else if (widthInPx < fromPx(theme.spacing(120))) {
      return "medium"
    } else {
      return "wide"
    }
  }
  const scale = getHorizontalScaleImpl()
  return { scale, widthInPx }
}
