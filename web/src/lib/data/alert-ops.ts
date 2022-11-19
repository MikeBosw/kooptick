import { gql, useMutation } from "@apollo/client"
import { ErrorInfo } from "react"
import {
  InsertInvoiceValuationMutation,
  InsertInvoiceValuationMutationVariables,
  InsertKooptianAlertMutation,
  InsertKooptianAlertMutationVariables,
} from "../../generated/graphql"
import { useKooptian } from "../auth/auth-context"
import { Alert } from "../alerts/alerts"

export const INSERT_KOOPTIAN_ALERT = gql`
  mutation InsertKooptianAlert($alert: event_insert_input!) {
    insert_event_one(object: $alert) {
      id
    }
  }
`

export const sendErrorAlert = async (error: Error, errorInfo: ErrorInfo): Promise<void> => {
  const kooptian = useKooptian()
  const [update] = useMutation<InsertKooptianAlertMutation, InsertKooptianAlertMutationVariables>(
    INSERT_KOOPTIAN_ALERT
  )
  if (!kooptian) {
    return
  }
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

export const sendAlert = async (alert: Alert, error?: Error): Promise<void> => {
  const kooptian = useKooptian()
  const [update] = useMutation<InsertKooptianAlertMutation, InsertKooptianAlertMutationVariables>(
    INSERT_KOOPTIAN_ALERT
  )
  if (!kooptian) {
    return
  }
  await update({
    mutation: INSERT_KOOPTIAN_ALERT,
    variables: {
      alert: {
        kooptian_id: kooptian.id,
        topic: alert.message,
        detail: { error },
        severity: alert.severity === "error" ? 3 : 0,
        when_observed: new Date().toISOString(),
      },
    },
  })
}
