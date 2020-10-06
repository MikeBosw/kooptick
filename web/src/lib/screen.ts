import { Theme, useTheme } from "@material-ui/core"
import { useEffect, useState } from "react"

export const useCramped = (): boolean => {
  if (!process.browser) {
    return false
  }
  const theme = useTheme()
  const [cramped, setCramped] = useState(isCramped(theme))
  useEffect(() => {
    function handleResize() {
      setCramped(isCramped(theme))
    }
    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("resize", handleResize)
    }
  })
  return cramped
}

const isCramped = (theme: Theme) =>
  Math.max(document.documentElement.clientWidth, window.innerWidth || 0) < theme.spacing() * 60
