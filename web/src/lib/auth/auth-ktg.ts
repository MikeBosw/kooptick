import { mustBe } from "../nulls"
import { useAuth } from "./auth-context"

type HasVariables<TVariables> = {
  variables?: TVariables
}

export const useUsernameVariable: <TVariables>(
  options?: HasVariables<TVariables>
) => HasVariables<TVariables & { username: string }> = <TVariables>(
  options?: HasVariables<TVariables>
) => {
  const { kooptian } = useAuth()
  const { username } = mustBe(kooptian)
  const variables = { ...(options?.variables || {}), username }
  if (!options) {
    return { variables } as HasVariables<TVariables & { username: string }>
  }
  return { ...options, variables } as HasVariables<TVariables & { username: string }>
}

export const useKooptianIdVariable: <TVariables>(
  options?: HasVariables<TVariables>
) => HasVariables<TVariables & { kooptianId: string }> = <TVariables>(
  options?: HasVariables<TVariables>
) => {
  const { kooptian } = useAuth()
  const { id: kooptianId } = mustBe(kooptian)
  const variables = { ...(options?.variables || {}), kooptianId }
  if (!options) {
    return { variables } as HasVariables<TVariables & { kooptianId: string }>
  }
  return { ...options, variables } as HasVariables<TVariables & { kooptianId: string }>
}
