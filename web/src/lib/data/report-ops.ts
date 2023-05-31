import { gql, useLazyQuery } from "@apollo/client"
import { Moment } from "moment"
import {
  GetInvoicesInRangeQuery,
  GetInvoicesInRangeQueryResult,
  GetInvoicesInRangeQueryVariables,
} from "../../generated/graphql"
import { useKooptianMaybe } from "../auth/auth-context"

const GET_INVOICES_IN_RANGE = gql`
  query GetInvoicesInRange($username: String!, $start: timestamptz!, $end: timestamptz!) {
    invoice_bookings_dates_view(
      where: {
        username: { _eq: $username }
        start_ts: { _gte: $start, _lte: $end }
        reportable: { _eq: true }
      }
      distinct_on: invoice_id
    ) {
      invoice_id
      client_id
    }
    invoice_bookings_dates_view_aggregate(
      where: {
        username: { _eq: $username }
        start_ts: { _gte: $start, _lte: $end }
        reportable: { _eq: true }
      }
      distinct_on: booking_id
    ) {
      aggregate {
        count(columns: booking_id)
      }
    }
    invoice_activities_dates_view(
      where: {
        username: { _eq: $username }
        happened_ts: { _gte: $start, _lte: $end }
        reportable: { _eq: true }
      }
      distinct_on: invoice_id
    ) {
      invoice_id
      client_id
    }
    invoice_activities_dates_view_aggregate(
      where: {
        username: { _eq: $username }
        happened_ts: { _gte: $start, _lte: $end }
        reportable: { _eq: true }
      }
      distinct_on: activity_id
    ) {
      aggregate {
        count(columns: activity_id)
      }
    }
  }
`

export const useInvoicesInRangeInclusive = (): {
  result: GetInvoicesInRangeQueryResult
  fetch: (start: Moment, end: Moment) => void
} => {
  const kooptian = useKooptianMaybe()
  const [fetch, resultUnnamed] = useLazyQuery<
    GetInvoicesInRangeQuery,
    GetInvoicesInRangeQueryVariables
  >(GET_INVOICES_IN_RANGE)
  const result = { ...resultUnnamed, name: "GetInvoicesInRange" }
  return {
    result,
    fetch: (start, end) =>
      fetch({
        variables: {
          username: kooptian?.username || "",
          start: start.toISOString(true),
          end: end.toISOString(true),
        },
        fetchPolicy: "cache-first",
      }),
  }
}
