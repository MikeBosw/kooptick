import { FetchResult, gql, useMutation, useSubscription } from "@apollo/client"
import {
  BookingValuation,
  DeleteImportRefreshRequestMutation,
  DeleteImportRefreshRequestMutationVariables,
  ImportRequest,
  InitImportRefreshRequestQuery,
  InitImportStateQuery,
  InsertImportRefreshRequestMutation,
  InsertImportRefreshRequestMutationVariables,
  InsertImportRequestMutation,
  InsertImportRequestMutationVariables,
  StreamBookingCountSubscription,
  StreamImportStateSummarySubscription,
} from "../../generated/graphql"
import { KtgClient, KtgResult } from "../ktg/ktg"
import Arrays from "../arrays"
import JsonSafe from "../json-safe"
import uuid4 from "../uuid4"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import { useStream } from "./data-ops"
import { Refresh } from "../../entity/refresh"
import { Env } from "../env/env"
import { Maybe } from "graphql/jsutils/Maybe"

Arrays.extend()

let cached: SummarizedImportOrNot | undefined

const INIT_IMPORT_REFRESH_REQUEST = gql`
  query InitImportRefreshRequest($username: String!) {
    import_refresh_request(where: { kooptian: { username: { _eq: $username } } }) {
      id
      did_succeed
      needs_resurrection
      rejection_remark
      deadline
      when_requested
      when_terminated
      when_acknowledged
      requested_by_ignite
    }
  }
`

const STREAM_IMPORT_REFRESH_REQUEST = gql`
  subscription StreamImportRefreshRequest($username: String!) {
    import_refresh_request(where: { kooptian: { username: { _eq: $username } } }) {
      id
      did_succeed
      needs_resurrection
      rejection_remark
      deadline
      when_requested
      when_terminated
      when_acknowledged
      requested_by_ignite
    }
  }
`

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

const STREAM_IMPORT_STATE_SUMMARY = gql`
  subscription StreamImportStateSummary($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      import_requests(limit: 1, order_by: { created_ts: desc }) {
        created_ts
        id
        ever_succeeded
        most_recent_terminated
        most_recent_succeeded
        most_recent_summary
        past_failures
        import_refresh_request {
          when_acknowledged
        }
      }
      booking_valuations {
        is_default
      }
    }
  }
`

const INIT_IMPORT_STATE = gql`
  query InitImportState($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      import_requests(limit: 1, order_by: { created_ts: desc }) {
        created_ts
        id
        ever_succeeded
        most_recent_attempt_ts
        most_recent_terminated
        most_recent_succeeded
        most_recent_summary
        most_recent_success_ts
        import_refresh_request {
          when_acknowledged
        }
      }
      booking_valuations {
        is_default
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
        most_recent_attempt_ts
        most_recent_terminated
        most_recent_succeeded
        most_recent_summary
        most_recent_success_ts
        import_refresh_request {
          when_acknowledged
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
    insert_import_request(
      objects: { id: $id, vendor_key: $vendorKey, kooptian_id: $kooptianId }
      on_conflict: {
        constraint: import_request_kooptian_id_vendor_vendor_key_key
        update_columns: []
      }
    ) {
      returning {
        id
      }
    }
    delete_import_refresh_request(where: { kooptian_id: { _eq: $kooptianId } }) {
      affected_rows
    }
    insert_import_refresh_request(objects: { vendor_key: $vendorKey, kooptian_id: $kooptianId }) {
      returning {
        id
      }
    }
  }
`

const INSERT_IMPORT_REFRESH_REQUEST = gql`
  mutation InsertImportRefreshRequest($kooptianId: uuid!, $id: uuid!) {
    insert_import_refresh_request(
      objects: { id: $id, vendor: "hostfully", kooptian_id: $kooptianId }
    ) {
      returning {
        id
        did_succeed
        when_requested
        when_acknowledged
        when_terminated
        needs_resurrection
      }
    }
  }
`

const DELETE_IMPORT_REFRESH_REQUEST = gql`
  mutation DeleteImportRefreshRequest($id: uuid!) {
    delete_import_refresh_request(where: { id: { _eq: $id } }) {
      affected_rows
    }
  }
`

export type ImportRefreshOrNot = {
  readonly refresh: Refresh | undefined
}

export type ImportSummary = {
  ownersLoaded?: number
  bookingsToCreate?: number
  propertiesFetched: number
  propertiesToFetch?: number
  propertiesWithOwner?: number
  propertiesWithBlob?: number
  propertiesWithBookingDates?: number
  propertiesWithBookingDollars?: number
  gotAgency?: boolean
}

export type SummarizedImportOrNot = {
  import?: {
    state: Pick<
      ImportRequest,
      | "created_ts"
      | "id"
      | "ever_succeeded"
      | "most_recent_terminated"
      | "most_recent_succeeded"
      | "past_failures"
    > & {
      most_recent_summary?: ImportSummary
      import_refresh_request?: Maybe<{
        readonly when_acknowledged?: boolean
      }>
    }
    bookingValuations?: Pick<BookingValuation, "is_default">[]
    bookingCount?: number
  }
}

export type HostfullyRequest = { apiKey: string }

export const useImportRefreshStream = (): KtgResult<ImportRefreshOrNot> => {
  return useStream<InitImportRefreshRequestQuery, ImportRefreshOrNot>(
    "import_refreshes",
    INIT_IMPORT_REFRESH_REQUEST,
    STREAM_IMPORT_REFRESH_REQUEST,
    {
      reify: (info: InitImportRefreshRequestQuery) => {
        return {
          refresh: info.import_refresh_request.first(),
        }
      },
    },
    undefined
  )
}

type ImportOrNot = { import?: InitImportStateQuery["kooptian"][0]["import_requests"][0] }

export const useImportStream = (): KtgResult<ImportOrNot> => {
  return useStream<InitImportStateQuery, ImportOrNot>(
    "import_request_lite",
    INIT_IMPORT_STATE,
    STREAM_IMPORT_STATE,
    { reify: (info) => ({ import: info.kooptian.first()?.import_requests.first() }) },
    undefined
  )
}

export const useImportSummaryStream = (): KtgResult<SummarizedImportOrNot> => {
  if (!Env.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const {
    data: importData,
    error: importError,
    loading: importLoading,
  } = useSubscription<StreamImportStateSummarySubscription>(STREAM_IMPORT_STATE_SUMMARY, {
    variables: { username: kooptian.username },
  })
  const {
    data: bookingData,
    error: bookingError,
    loading: bookingLoading,
  } = useSubscription<StreamBookingCountSubscription>(STREAM_BOOKING_COUNT, {
    variables: { username: kooptian.username },
  })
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
  const { most_recent_summary, ...restOfState } = importState
  const state = {
    ...restOfState,
    most_recent_summary: most_recent_summary as unknown as ImportSummary,
  }
  const data: SummarizedImportOrNot = {
    import: {
      state,
      bookingCount: bookingData?.hostfully_booking_order_aggregate.aggregate?.count || 0,
    },
  }
  cached = data
  return { data, error: error, loading: loading }
}

export const useCreateImportRequest = (): ((request: HostfullyRequest) => Promise<void>) => {
  const { kooptian } = useAuth()
  if (!kooptian) {
    return () => {
      throw new Error("not signed in")
    }
  }
  const id = uuid4()
  const [update] = useMutation<InsertImportRequestMutation, InsertImportRequestMutationVariables>(
    INSERT_IMPORT_REQUEST
  )
  const kooptianId = kooptian?.id
  return async ({ apiKey: vendorKey }: HostfullyRequest) => {
    const { errors } = await update({
      variables: { kooptianId, id, vendorKey },
      optimisticResponse: {
        __typename: "mutation_root",
        insert_import_request: {
          returning: [{ id }],
        },
        delete_import_refresh_request: {
          affected_rows: 0,
        },
        insert_import_refresh_request: {
          returning: [{ id }],
        },
      },
    })
    if (errors) {
      throw new Error(`error starting import: ${JsonSafe.stringify(errors)}`)
    }
  }
}

export const deleteImportRefreshRequest = (
  ktg: KtgClient,
  { id }: Refresh
): Promise<FetchResult<DeleteImportRefreshRequestMutation>> => {
  return ktg.mutate<
    DeleteImportRefreshRequestMutation,
    DeleteImportRefreshRequestMutationVariables
  >({
    mutation: DELETE_IMPORT_REFRESH_REQUEST,
    variables: { id },
    optimisticResponse: {
      __typename: "mutation_root",
      delete_import_refresh_request: {
        affected_rows: 1,
      },
    },
  })
}

export const useDeleteImportRefreshRequest = (): ((refresh: { id: string }) => Promise<void>) => {
  const { kooptian } = useAuth()
  if (!kooptian) {
    return () => {
      throw new Error("not signed in")
    }
  }
  const [update] = useMutation<
    DeleteImportRefreshRequestMutation,
    DeleteImportRefreshRequestMutationVariables
  >(DELETE_IMPORT_REFRESH_REQUEST)
  return async ({ id }) => {
    const { errors, data } = await update({
      variables: { id },
    })
    if (errors) {
      throw new Error(`error deleting import request: ${JsonSafe.stringify(errors)}`)
    }
    if ((data?.delete_import_refresh_request?.affected_rows || 0) < 1) {
      console.warn(
        `deletion of import refresh request ${id} "succeeded" but was a no-op: ${JsonSafe.stringify(
          data
        )}`
      )
    }
  }
}

export const useCreateImportRefreshRequest = (): (() => Promise<void>) => {
  const { kooptian } = useAuth()
  if (!kooptian) {
    return () => {
      throw new Error("not signed in")
    }
  }
  const id = uuid4()
  const [update] = useMutation<
    InsertImportRefreshRequestMutation,
    InsertImportRefreshRequestMutationVariables
  >(INSERT_IMPORT_REFRESH_REQUEST)
  const kooptianId = kooptian.id
  return async () => {
    const variables = { kooptianId, id }
    console.log("insert_import_refresh_request variables:", variables)
    const { errors } = await update({
      variables,
      optimisticResponse: {
        __typename: "mutation_root",
        insert_import_refresh_request: {
          returning: [
            {
              id,
              needs_resurrection: false,
              when_requested: new Date().getTime(),
              when_terminated: null,
              when_acknowledged: null,
              did_succeed: false,
            },
          ],
        },
      },
    })
    if (errors) {
      throw new Error(`error starting refresh: ${JsonSafe.stringify(errors)}`)
    }
  }
}
