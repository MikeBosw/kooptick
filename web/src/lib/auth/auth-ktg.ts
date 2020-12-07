import { useKooptian } from "./auth-context"

type HasVariables<TVariables> = {
  variables?: TVariables
}

export const useUsernameVariable: <TVariables>(
  options?: HasVariables<TVariables>
) => HasVariables<TVariables & { username: string }> = <TVariables>(
  options?: HasVariables<TVariables>
) => {
  const { username } = useKooptian()
  const variables = { ...(options?.variables || {}), username }
  if (!options) {
    return { variables } as HasVariables<TVariables & { username: string }>
  }
  return { ...options, variables } as HasVariables<TVariables & { username: string }>
}
