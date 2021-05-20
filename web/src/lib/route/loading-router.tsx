import { useRouter } from "next/router"
import { useEffect, useState } from "react"
import { useLoadingEffect } from "../loading/loading-context"

export const useLoadingRouter = (path: string): (() => void) => {
  const { asPath } = useRouter()
  const { goToRoute } = useLoadingRouterWithLoadingKey(`loading-router:from:${asPath}:to:${path}`)
  return () => goToRoute(path)
}

export const useLoadingRouterWithLoadingKey = (
  loadingEffectId: string
): { goToRoute: (path: string) => void } => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  useLoadingEffect(loadingEffectId, loading, [loading])
  const [goTo, setGoTo] = useState("")
  const [started, setStarted] = useState(false)
  useEffect(() => {
    if (!goTo) {
      return
    }
    if (started) {
      return
    }
    if (router.asPath === goTo || router.pathname === goTo) {
      return
    }
    setStarted(true)
    setLoading(true)
    let stillMounted = true
    const goFrom = router.asPath
    console.log(`loading-router goTo(${goFrom} -> ${goTo}): going`)
    router.push(goTo).finally(() => {
      if (!stillMounted) {
        return
      }
      setLoading(false)
    })
    return () => {
      stillMounted = false
      console.log(`loading-router goTo(${goFrom} -> ${goTo}): unmounting`)
    }
  }, [goTo, started, router.asPath])
  return {
    goToRoute: (path) => setGoTo(path),
  }
}
