import { useRouter } from "next/router"
import { useEffect, useState } from "react"
import { Entity, EntityType, EntityWords } from "../../entity/entity-type"
import { mustBe } from "../nulls"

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

const useJump = (): ((path: string) => void) => {
  const router = useRouter()
  const [path, setPath] = useState("")
  useEffect(() => {
    if (!path) {
      return
    }
    router.push(path).then()
  }, [path])
  return (destination: string) => {
    if (path) {
      return
    }
    setPath(destination)
  }
}

const useJumpRecipe = <T extends Entity<T>>(recipe: (entity?: T) => string) => {
  const jump = useJump()
  return (entity?: T) => jump(recipe(entity))
}

export const useViewEntity = (): (<T extends Entity<T>>(entity: T) => void) => {
  return useJumpRecipe(
    (entity?) => `/${EntityWords[mustBe(entity).kind].path}/${mustBe(entity).id}`
  )
}

export const useViewEntities = (entityType: EntityType): (() => void) => {
  return useJumpRecipe(() => `/${entityType}`)
}

export const useEditEntity = <T extends Entity<T>>(): ((entity: T) => void) => {
  return useJumpRecipe(
    (entity?) => `/${EntityWords[mustBe(entity).kind].path}/${mustBe(entity).id}/edit`
  )
}

export const useCreateEntity = (entityType: EntityType): (() => void) => {
  return useJumpRecipe(() => `/${entityType}/create`)
}
