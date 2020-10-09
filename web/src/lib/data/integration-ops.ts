import { gql, useMutation, useSubscription } from "@apollo/client"
import {
  GetImportStateSubscription,
  Import_State,
  InsertImportRequestMutation,
} from "../../generated/graphql"
import { KtgStream } from "../ktg/ktg"
import Arrays from "../arrays"
import JsonSafe from "../json-safe"
import uuid4 from "../uuid4"
import { useAuth, useKooptian } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"

Arrays.extend()

let cached: Import | undefined

const GET_IMPORT_STATE = gql`
  subscription GetImportState($username: String!) {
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

const INSERT_IMPORT_REQUEST = gql`
  mutation InsertImportRequest($blob: jsonb!, $kooptianId: uuid!, $id: uuid!) {
    insert_import_request(objects: { id: $id, blob: $blob, kooptian_id: $kooptianId }) {
      returning {
        id
      }
    }
  }
`

export type Import = {
  id?: string
  import_state?: Omit<
    Omit<Omit<Import_State, "import_request">, "import_state_blob_revisions">,
    "import_state_blob_revisions_aggregate"
  > | null
}

export type HostfullyRequest = { apiKey: string }

export const useImportStream = (): KtgStream<Import> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const { data: info, error, loading } = useSubscription<GetImportStateSubscription>(
    GET_IMPORT_STATE,
    { variables: { username: kooptian.username } }
  )
  if (cached && loading) {
    return { data: cached, loading: false }
  }
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { error, loading }
  }
  if (info?.kooptian.length !== 1) {
    return { error: new Error("failed to load request state - probably an auth issue"), loading }
  }
  const data: Import = info.kooptian[0].import_requests.first() || {}
  cached = data
  return { data, error, loading }
}

export const useCreateImportRequest = (): ((request: HostfullyRequest) => Promise<void>) => {
  const id = uuid4()
  const [update] = useMutation<InsertImportRequestMutation>(INSERT_IMPORT_REQUEST, {
    update: (cache, { errors }) => {
      if (errors) {
        return
      }
      // This doesn't seem to have any effect. We never see FAKE_BLOB.
      cache.writeQuery<GetImportStateSubscription>({
        query: GET_IMPORT_STATE,
        data: {
          kooptian: [
            {
              import_requests: [
                { id, created_ts: new Date().getTime(), blob: { FAKE_BLOB: "fake" } },
              ],
            },
          ],
        },
      })
    },
  })
  const kooptianId = useKooptian().id
  return async (blob: HostfullyRequest) => {
    const { errors } = await update({
      variables: { kooptianId, id, blob },
      optimisticResponse: {
        __typename: "mutation_root",
        insert_import_request: {
          returning: [{ id }],
        },
      },
    })
    if (errors) {
      throw new Error(`error starting import: ${JsonSafe.stringify(errors)}`)
    }
  }
}
