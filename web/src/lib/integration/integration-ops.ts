import { gql, useMutation, useSubscription } from "@apollo/client"
import { Import_State } from "../../generated/graphql"
import { useUsernameVariable } from "../auth/auth-ktg"
import { KtgStream } from "../ktg/ktg"
import { GraphQLError } from "graphql"

const GET_IMPORT_STATE = gql`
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

const CREATE_IMPORT_REQUEST = gql`
  mutation InsertRequest($blob: jsonb!, $kooptianId: uuid!) {
    insert_import_request(objects: { blob: $blob, kooptian_id: $kooptianId }) {
      returning {
        id
      }
    }
  }
`

export type ImportState = { request_id?: string; state?: Omit<Import_State, "import_request"> }

export type HostfullyRequest = { apiKey: string }

export const useIntegrationStream: () => KtgStream<ImportState> = () => {
  const { data: info, error, loading } = useSubscription(GET_IMPORT_STATE, useUsernameVariable())
  if (error || loading) {
    return { error, loading }
  }
  if (info?.kooptian.length !== 1) {
    return { error: new Error("failed to load request state - probably an auth issue"), loading }
  }
  const requests = info.kooptian[0].import_requests
  const data = requests.length ? requests[0] : {}
  return { data, error, loading }
}

export const startIntegration = async (
  request: HostfullyRequest
): Promise<ReadonlyArray<GraphQLError> | undefined> => {
  const [update] = useMutation(CREATE_IMPORT_REQUEST)
  const { errors } = await update(useUsernameVariable({ variables: { blob: request } }))
  return errors
}
