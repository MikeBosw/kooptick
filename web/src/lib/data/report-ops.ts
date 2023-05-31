import { gql, useLazyQuery } from "@apollo/client"
import { Moment } from "moment"
import { GetInvoicesInRangeQuery, GetInvoicesInRangeQueryVariables } from "../../generated/graphql"
import { useKooptianMaybe } from "../auth/auth-context"

const GET_INVOICES_IN_RANGE = gql`
  query GetInvoicesInRange($username: String!, $start: timestamptz!, $end: timestamptz!) {
    invoice_bookings_dates_view(
      where: { username: { _eq: $username }, start_ts: { _gte: $start, _lte: $end } }
      distinct_on: invoice_id
    ) {
      invoice_id
    }
    invoice_activities_dates_view(
      where: { username: { _eq: $username }, happened_ts: { _gte: $start, _lte: $end } }
      distinct_on: invoice_id
    ) {
      invoice_id
    }
  }
`

export const useInvoicesInRangeInclusive = (start: Moment, end: Moment) => {
  const kooptian = useKooptianMaybe()
  const [result, fetch] = useLazyQuery<GetInvoicesInRangeQuery, GetInvoicesInRangeQueryVariables>(
    GET_INVOICES_IN_RANGE,
    {
      variables: {
        username: kooptian?.username || "",
        start: start.toISOString(true),
        end: end.toISOString(true),
      },
      fetchPolicy: "cache-first",
    }
  )
  return { result, fetch }
}
