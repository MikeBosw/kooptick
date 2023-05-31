import { useState } from "react"

export type ReactState<T> = {
  value: NonNullable<ReturnType<typeof useState<T>>[0]>
  setValue: (value: NonNullable<ReturnType<typeof useState<T>>[0]>) => void
}
