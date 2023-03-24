export const NOT_SIGNED_IN = new Error("not signed in")

export const isError = (value: unknown): value is Error => {
  const { name, stack, message } = value as { name?: unknown; stack?: unknown; message?: unknown }
  return (
    value instanceof Error ||
    (typeof stack === "string" && typeof message === "string" && typeof name === "string")
  )
}

export const toJsonizableError = (error: unknown): unknown => {
  if (isError(error)) {
    const { name, stack, message } = error
    const full = { ...error, name, stack, message }
    const partial = { name, stack, message }
    try {
      JSON.stringify(full)
      return full
    } catch (_) {
      return partial
    }
  }
  try {
    JSON.stringify(error)
    return error
  } catch (_) {
    console.warn(
      "error object is non-JSON-friendly; it may be incorrectly transmitted over the wire:",
      { errorOrValue: error }
    )
    return `${error}`
  }
}
