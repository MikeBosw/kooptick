import { gql, useSubscription } from "@apollo/client"
import { Import_State } from "../../generated/graphql"
import { useAuthVariables } from "../auth/auth-ktg"
import { KtgStream } from "../ktg/ktg"

const GET_INTEGRATION_STATE = gql`
  subscription GetIntegrationState($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      import_requests(limit: 1, order_by: { created_ts: desc }) {
        created_ts
        blob
        id
        import_state {
          succeeded_ever
          terminated
          most_recent_attempt_ts
          import_request_id
          blob
        }
      }
    }
  }
`

export type ImportState = Omit<Import_State, "import_request">

export const useIntegrationStream: () => KtgStream<ImportState> = () => {
  const { data, error, loading } = useSubscription(GET_INTEGRATION_STATE, useAuthVariables())
  if (error || loading) {
    return { error, loading }
  }
  if (data?.kooptian.length !== 1) {
    return { error, loading }
  }
  if (data.kooptian[0].import_requests.length !== 1) {
    return { error, loading }
  }
  if (!data.kooptian[0].import_requests[0].import_state) {
    return { error, loading }
  }
  return { data: data.kooptian[0].import_requests[0].import_state, error, loading }
}
