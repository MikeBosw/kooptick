import { useRouter } from "next/router"
import { useEffect, useState } from "react"
import { useLoadingEffect } from "../loading/loading-context"
import { RoutingCause } from "./routing-cause"
import { Routes } from "./route"

export const useLoadingRouterWithLoadingKey = (
  loadingEffectId: string
): { goToRoute: (path: string, cause: RoutingCause) => void } => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  useLoadingEffect(loadingEffectId, loading, [loading])
  const [dst, setDst] = useState("")
  const [cause, setCause] = useState<RoutingCause>()
  const [started, setStarted] = useState(false)
  useEffect(() => {
    if (!dst || !cause) {
      return
    }
    if (started) {
      return
    }
    if (router.asPath === dst || router.pathname === dst) {
      return
    }
    setStarted(true)
    setLoading(true)
    let stillMounted = true
    const goFrom = router.asPath
    console.log(`loading-router "${loadingEffectId}" goTo(${goFrom} -> ${dst}): going`)
    Routes.go(router, dst, cause).finally(() => {
      if (!stillMounted) {
        return
      }
      setLoading(false)
    })
    return () => {
      stillMounted = false
      console.log(`loading-router "${loadingEffectId}" goTo(${goFrom} -> ${dst}): unmounting`)
    }
  }, [dst, started, router.asPath])
  return {
    goToRoute: (path, cause) => {
      setCause(cause)
      setDst(path)
    },
  }
}
