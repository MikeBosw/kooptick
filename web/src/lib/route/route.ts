import { useEffect, useState } from "react"
import { Entity, EntityMeta } from "../../entity/entity"
import { be } from "../nulls"
import { useLoadingRouterWithLoadingKey } from "./loading-router"
import { RoutingCause } from "./routing-cause"
import { NextRouter } from "next/router"
import moment from "moment"
import Arrays from "../arrays"
import { Env } from "../env/env"

Arrays.extend()

const APP_INITIATED_JUMPS = "app-initiated-jumps"

interface Move {
  when: number
  where: string
}

const hasLoop = (movesNonClick: Move[]): boolean => {
  const whensByWhere = new Map<string, number[]>()
  movesNonClick.forEach(({ when, where }) =>
    whensByWhere.set(where, (whensByWhere.get(where) || []).concat(when))
  )
  return !!Array.from(whensByWhere.values()).find((whens) => whens.length > 1)
}

class KtRouter {
  private movesNonClick: Move[]

  constructor() {
    this.movesNonClick = KtRouter.loadMovesNonClick()
  }

  async go(router: NextRouter, path: string, cause: RoutingCause) {
    try {
      if (cause === "on-click") {
        this.clearMoves()
      }
      this.addMove(path)
    } catch (e) {
      console.error("failed to check routes for possible loops", e)
    }
    return router.push(path)
  }

  async ungo(router: NextRouter, cause: RoutingCause) {
    try {
      if (cause === "on-click") {
        this.clearMoves()
      }
      this.addMove("<back>")
    } catch (e) {
      console.error("failed to check routes for possible loops", e)
    }
    return router.back()
  }

  private static loadMovesNonClick() {
    if (!Env.browser) {
      return
    }
    try {
      const item = window.localStorage.getItem(APP_INITIATED_JUMPS)
      if (!item) {
        return []
      }
      return JSON.parse(item)
    } catch (e) {
      console.error("could not check for route loops", e)
      return []
    }
  }

  private clearMoves() {
    this.movesNonClick = []
    window.localStorage.setItem(APP_INITIATED_JUMPS, JSON.stringify(this.movesNonClick))
  }

  private addMove(path: string) {
    const now = moment()
    const cutOffIndex = this.movesNonClick
      .filter(({ when }) => moment(when).isAfter(now.subtract(3, "minutes")))
      .map((_, index) => index)
      .first()
    if (cutOffIndex === undefined) {
      this.movesNonClick = []
    } else {
      this.movesNonClick = this.movesNonClick.slice(cutOffIndex)
    }
    this.movesNonClick.push({ where: path, when: now.unix() })
    if (hasLoop(this.movesNonClick)) {
      console.warn("route loop detected:", this.movesNonClick)
    }
    window.localStorage.setItem(APP_INITIATED_JUMPS, JSON.stringify(this.movesNonClick))
  }
}

const INSTANCE = new KtRouter()

const useJump = (cause: RoutingCause): ((path: string) => void) => {
  const router = useLoadingRouterWithLoadingKey("jump")
  const [path, setPath] = useState("")
  useEffect(() => {
    if (!path) {
      return
    }
    router.goToRoute(path, cause)
  }, [path])
  return (destination: string) => {
    if (path) {
      return
    }
    setPath(destination)
  }
}

const useJumpRecipe = <T extends Entity<T>>(
  cause: RoutingCause,
  recipe: (entity?: T) => string
) => {
  const jump = useJump(cause)
  return (entity?: T) => jump(recipe(entity))
}

function base<T extends Entity<T>>(meta: EntityMeta<T>) {
  return meta.path || meta.words.plural
}

export const useViewEntity = (cause: RoutingCause): (<T extends Entity<T>>(entity: T) => void) => {
  return useJumpRecipe(cause, (entity) => `/${base(be(entity).meta)}/${be(entity).id}`)
}

export const useRouteHash = (): string => {
  if (!Env.browser) {
    return ""
  }
  if (!window.location.hash) {
    return ""
  }
  const hash = window.location.hash
  if (hash.indexOf("#") < 0) {
    return ""
  }
  return hash.substring(hash.indexOf("#") + 1)
}

export const getCreateRoute = <T extends Entity<T>>(meta: EntityMeta<T>): string => {
  return `/${base(meta)}/create`
}

export const getEditRoute = <T extends Entity<T>>(entity: T): string => {
  return `/${base(entity.meta)}/${entity.id}`
}

export const Routes = {
  go: INSTANCE.go.bind(INSTANCE),
  ungo: INSTANCE.ungo.bind(INSTANCE),
}
