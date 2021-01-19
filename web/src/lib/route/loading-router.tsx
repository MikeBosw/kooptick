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
      router.push(path).catch(() => setLoading(false))
    },
  }
}
