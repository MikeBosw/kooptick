// Hook
import { useCallback, useEffect, useState } from "react"

export const useAsyncFn = <T>(
  asyncFunction: () => Promise<T>,
  options: { immediate?: boolean; onError?: (e: Error) => void } = {}
): {
  execute: () => Promise<void>
  status: "idle" | "pending" | "success" | "error"
  value: T | null
  error: Error | null
} => {
  const { immediate, onError } = options
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle")
  const [value, setValue] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)

  // The execute function wraps asyncFunction and
  // handles setting state for pending, value, and error.
  // useCallback ensures the below useEffect is not called
  // on every render, but only if asyncFunction changes.
  const execute: () => Promise<void> = useCallback(() => {
    setStatus("pending")
    setValue(null)
    setError(null)

    return asyncFunction()
      .then((response: T) => {
        setValue(response)
        setStatus("success")
      })
      .catch((error: Error) => {
        if (onError) {
          onError(error)
        }
        setError(error)
        setStatus("error")
      })
  }, [asyncFunction])

  // Call execute if we want to fire it right away.
  // Otherwise execute can be called later, such as
  // in an onClick handler.
  useEffect(() => {
    if (immediate) {
      execute().then()
    }
  }, [execute, immediate])

  return { execute, status, value, error }
}
