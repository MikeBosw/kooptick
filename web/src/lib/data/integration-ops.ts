import { gql, useMutation, useSubscription } from "@apollo/client"
import {
  BookingValuation,
  ImportRequest,
  InsertImportRequestMutation,
  InsertImportRequestMutationVariables,
  StreamBookingCountSubscription,
  StreamImportStateSubscription,
  VendorImportState,
} from "../../generated/graphql"
import { KtgResult } from "../ktg/ktg"
import Arrays from "../arrays"
import JsonSafe from "../json-safe"
import uuid4 from "../uuid4"
import { useAuth, useKooptian } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"

Arrays.extend()

let cached: ImportOrNot | undefined

const STREAM_BOOKING_COUNT = gql`
  subscription StreamBookingCount($username: String!) {
    hostfully_booking_order_aggregate(
      where: { bookings: { realty_version: { kooptian: { username: { _eq: $username } } } } }
    ) {
      aggregate {
        count
      }
    }
  }
`

const STREAM_IMPORT_STATE = gql`
  subscription StreamImportState($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      import_requests(limit: 1, order_by: { created_ts: desc }) {
        created_ts
        id
        ever_succeeded
        most_recent_terminated
        most_recent_succeeded
        most_recent_summary
        vendor_import_state {
          blob
        }
      }
      booking_valuations {
        is_default
      }
    }
  }
`

const INSERT_IMPORT_REQUEST = gql`
  mutation InsertImportRequest($vendorKey: String!, $kooptianId: uuid!, $id: uuid!) {
    insert_import_request(objects: { id: $id, vendor_key: $vendorKey, kooptian_id: $kooptianId }) {
      returning {
        id
      }
    }
    insert_import_refresh_request(objects: { vendor_key: $vendorKey, kooptian_id: $kooptianId }) {
      returning {
        id
      }
    }
  }
`

export type ImportOrNot = {
  import?: {
    state: Pick<
      ImportRequest,
      | "created_ts"
      | "id"
      | "ever_succeeded"
      | "most_recent_terminated"
      | "most_recent_succeeded"
      | "most_recent_summary"
    > & { vendor_import_state?: Pick<VendorImportState, "blob"> | null }
    bookingValuations?: Pick<BookingValuation, "is_default">[]
    bookingCount?: number
  }
}

export type HostfullyRequest = { apiKey: string }

export const useImportStream = (): KtgResult<ImportOrNot> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const { data: importData, error: importError, loading: importLoading } = useSubscription<
    StreamImportStateSubscription
  >(STREAM_IMPORT_STATE, { variables: { username: kooptian.username } })
  const { data: bookingData, error: bookingError, loading: bookingLoading } = useSubscription<
    StreamBookingCountSubscription
  >(STREAM_BOOKING_COUNT, { variables: { username: kooptian.username } })
  const loading = importLoading || bookingLoading
  const error = importError || bookingError
  if (cached && loading) {
    return { data: cached, loading: false }
  }
  if (error) {
    return { error: error, loading: false }
  }
  if (loading) {
    return { error: error, loading: loading }
  }
  if (importData?.kooptian.length !== 1) {
    return {
      error: new Error("failed to load request state - probably an auth issue"),
      loading: loading,
    }
  }
  const importState = importData.kooptian[0].import_requests.first()
  if (!importState) {
    return { data: {}, loading: false }
  }
  const data: ImportOrNot = {
    import: {
      state: importState,
      bookingCount: bookingData?.hostfully_booking_order_aggregate.aggregate?.count || 0,
    },
  }
  cached = data
  return { data, error: error, loading: loading }
}

export const useCreateImportRequest = (): ((request: HostfullyRequest) => Promise<void>) => {
  const id = uuid4()
  const [update] = useMutation<InsertImportRequestMutation, InsertImportRequestMutationVariables>(
    INSERT_IMPORT_REQUEST
  )
  const kooptianId = useKooptian().id
  return async ({ apiKey: vendorKey }: HostfullyRequest) => {
    const { errors } = await update({
      variables: { kooptianId, id, vendorKey },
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
