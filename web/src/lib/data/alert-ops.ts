import { gql, useMutation } from "@apollo/client"
import { ErrorInfo } from "react"
import {
  InsertKooptianAlertMutation,
  InsertKooptianAlertMutationVariables,
} from "../../generated/graphql"
import { useAuth } from "../auth/auth-context"
import { Alert } from "../alerts/alerts"
import { KtgClient } from "../ktg/ktg"
import Kooptian from "../../entity/kooptian"
import { toJsonizableError } from "../error/error"

export const INSERT_KOOPTIAN_ALERT = gql`
  mutation InsertKooptianAlert($alert: event_insert_input!) {
    insert_event_one(object: $alert) {
      id
    }
  }
`

export const useSendError = ():
  | ((error: Error, errorInfo: ErrorInfo) => Promise<void>)
  | undefined => {
  const { kooptian } = useAuth()
  const [update] = useMutation<InsertKooptianAlertMutation, InsertKooptianAlertMutationVariables>(
    INSERT_KOOPTIAN_ALERT
  )
  if (!kooptian) {
    return undefined
  }
  return async (error, errorInfo) => {
    const { message, stack, name } = error
    await update({
      mutation: INSERT_KOOPTIAN_ALERT,
      variables: {
        alert: {
          kooptian_id: kooptian.id,
          topic: "an uncaught error has broken the UI",
          detail: { error: { name, message, stack, reactInfo: errorInfo } },
          severity: 3,
          when_observed: new Date().toISOString(),
        },
      },
    })
  }
}

export const useSendToAdmin = (
  kooptian: Kooptian,
  ktg: KtgClient
): ((alert: Alert, errorDetails?: unknown) => Promise<void>) => {
  return async (alert: Alert, errorMaybe?: unknown): Promise<void> => {
    const error = errorMaybe && toJsonizableError(errorMaybe)
    let detail
    if (alert.topic && !alert.message && !error) {
      detail = ""
    } else if (alert.message && !alert.topic && !error) {
      detail = ""
    } else if (alert.topic) {
      detail = { message: alert.message, error }
    } else {
      detail = { error }
    }
    await ktg.mutate<InsertKooptianAlertMutation, InsertKooptianAlertMutationVariables>({
      mutation: INSERT_KOOPTIAN_ALERT,
      variables: {
        alert: {
          kooptian_id: kooptian.id,
          topic: alert.topic || alert.message,
          detail,
          severity: alert.severity === "error" ? 3 : alert.severity === "warning" ? 2 : 0,
          when_observed: new Date().toISOString(),
          worth_mentioning_even_if_benign: true,
        },
      },
    })
  }
}
