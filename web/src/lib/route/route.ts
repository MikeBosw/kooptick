import { useRouter } from "next/router"
import { useEffect, useState } from "react"

export const useGoTo = (path: string): (() => void) => {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!ready) {
      return
    }
    router.push(path).then()
  }, [ready])
  return () => setReady(true)
}

export type EntityType = "invoices" | "realties" | "bookings" | "properties"

export const useViewEntity = (entityType: EntityType, id: string): (() => void) => {
  return useGoTo(`/${entityType}/${id}`)
}

export const useViewEntities = (entityType: EntityType): (() => void) => {
  return useGoTo(`/${entityType}`)
}

export const useEditEntity = (entityType: EntityType, id: string): (() => void) => {
  return useGoTo(`/${entityType}/${id}/edit`)
}

export const useCreateEntity = (entityType: EntityType): (() => void) => {
  return useGoTo(`/${entityType}/create`)
}
