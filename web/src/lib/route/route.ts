import { useRouter } from "next/router"
import { useEffect, useState } from "react"
import { Entity, EntityMeta, EntityType } from "../../entity/entity"
import { be } from "../nulls"
import { useLoadingRouterWithLoadingKey } from "./loading-router"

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
  const router = useLoadingRouterWithLoadingKey("jump")
  const [path, setPath] = useState("")
  useEffect(() => {
    if (!path) {
      return
    }
    router.goToRoute(path)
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

function base<T extends Entity<T>>(meta: EntityMeta<T>) {
  return meta.path || meta.words.plural
}

export const useViewEntity = (): (<T extends Entity<T>>(entity: T) => void) => {
  return useJumpRecipe((entity) => `/${base(be(entity).meta)}/${be(entity).id}`)
}

export const useViewEntities = (entityType: EntityType): (() => void) => {
  return useJumpRecipe(() => `/${entityType}`)
}

export const useEditEntity = <T extends Entity<T>>(): ((entity: T) => void) => {
  return useJumpRecipe((entity?) => `/${base(be(entity).meta)}/${be(entity).id}`)
}

export const useCreateEntity = <T extends Entity<T>>(meta: EntityMeta<T>): (() => void) => {
  return useJumpRecipe(() => `/${base(meta)}/create`)
}

export const getCreateRoute = <T extends Entity<T>>(meta: EntityMeta<T>): string => {
  return `/${base(meta)}/create`
}

export const getEditRoute = <T extends Entity<T>>(entity: T): string => {
  return `/${base(entity.meta)}/${entity.id}`
}
