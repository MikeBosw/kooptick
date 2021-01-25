import { useRouter } from "next/router"
import { useState } from "react"
import { useLoadingEffect } from "../loading/loading-context"

export const useLoadingRouter = (
  loadingEffectId: string
): { goToRoute: (path: string) => void } => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  useLoadingEffect(loadingEffectId, loading, [loading])
  return {
    goToRoute: (path) => {
      setLoading(true)
      let stillMounted = true
      router.push(path).finally(() => {
        if (!stillMounted) {
          return
        }
        setLoading(false)
      })
      return () => (stillMounted = false)
    },
  }
}
