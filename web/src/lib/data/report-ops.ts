import {
  gql,
  LazyQueryResult,
  LazyQueryResultTuple,
  QueryResult,
  useLazyQuery,
} from "@apollo/client"
import { Moment } from "moment"
import {
  GetInvoicesInRangeQuery,
  GetInvoicesInRangeQueryResult,
  GetInvoicesInRangeQueryVariables,
  InitInvoicesHeavyQuery,
  InitInvoicesHeavyQueryVariables,
  InitInvoicesQuery,
  InvoiceBoolExp,
} from "../../generated/graphql"
import { useKooptianMaybe } from "../auth/auth-context"
import { Alerter, AlertError } from "../alerts/alerts"
import { invoicesFromKtg } from "./transform/invoice-transform"
import { be } from "../nulls"
import { KtgResult, LazyResult } from "../ktg/ktg"
import { FRAGMENT_INVOICE, KooptianInvoices, KooptianInvoiceStubs } from "./invoice-ops"
import { useAlerts } from "../alerts/alerts-context"
import { useStream, useStreamLazy } from "./data-ops"
import Kooptian from "../../entity/kooptian"
import { doesExist, hasExisted } from "../../entity/invoice"
import { CLIENT_FIELDS_FRAGMENT } from "./client-ops"
import { REALTY_FIELDS_FRAGMENT } from "./realty-ops"

const GET_INVOICES_IN_RANGE = gql`
  query GetInvoicesInRange($username: String!, $start: timestamptz!, $end: timestamptz!) {
    invoice(
      where: {
        invoice_kooptian: { username: { _eq: $username } }
        intended_start_of_bookings: { _gte: $start }
        intended_end_of_bookings: { _lte: $end }
        deleted: { _eq: false }
        reportable: { _eq: true }
      }
    ) {
      intended_start_of_bookings
      intended_end_of_bookings
      invoice_id: id
      client_id
      invoice_activities_aggregate(where: { deleted_from_invoice: { _eq: false } }) {
        aggregate {
          count
        }
      }
      invoice_bookings_aggregate(where: { deleted_from_invoice: { _eq: false } }) {
        aggregate {
          count
        }
      }
    }
  }
`

const GET_INVOICES_IN_RANGE_BASED_ON_LINE_ITEMS = gql`
  query GetInvoicesInRangeBasedOnLineItems(
    $username: String!
    $start: timestamptz!
    $end: timestamptz!
  ) {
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
  fetch: (
    start: Moment,
    end: Moment
  ) => Promise<QueryResult<GetInvoicesInRangeQuery, GetInvoicesInRangeQueryVariables>>
} => {
  const kooptian = useKooptianMaybe()
  const [fetch, resultUnnamed] = useLazyQuery<
    GetInvoicesInRangeQuery,
    GetInvoicesInRangeQueryVariables
  >(GET_INVOICES_IN_RANGE)
  const result = { ...resultUnnamed, name: "GetInvoicesInRange" }
  return {
    result,
    fetch: async (start, end) =>
      await fetch({
        variables: {
          username: kooptian?.username || "",
          start: start.toISOString(true),
          end: end.toISOString(true),
        },
        fetchPolicy: "cache-first",
      }),
  }
}
const INIT_INVOICES_HEAVY = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  ${FRAGMENT_INVOICE}
  ${REALTY_FIELDS_FRAGMENT}
  query InitInvoicesHeavy(
    $username: String!
    $includeDeleted: Boolean!
    $where: invoice_bool_exp = {}
  ) {
    invoice(
      where: {
        _and: [
          {
            client_version: { kooptian: { username: { _eq: $username } } }
            _or: [{ deleted: { _eq: false } }, { deleted: { _eq: $includeDeleted } }]
          }
          $where
        ]
      }
    ) {
      ...InvoiceParts
      invoice_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      client_version {
        kooptian {
          prefs
        }
        ...ClientRevisionParts
      }
      invoice_activities(order_by: { happened_ts: desc }) {
        id
        realty_version {
          ...RealtyPartsVersioned
        }
        activity {
          name
          cost_cents
          details
          id
        }
        deleted_from_invoice
        happened_ts
      }
      invoice_bookings(order_by: { booking_version: { start_ts: desc } }) {
        deleted_from_invoice
        booking_version {
          id
          revision
          revision_ts
          end_ts
          start_ts
          status
          guest_first_name
          guest_last_name
          revenue_cents
          platform
          named_fees_blob {
            blob
          }
          realty_version {
            ...RealtyPartsVersioned
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
            notes
          }
          hostfully_booking_order_version {
            hostfully_lead_id
            revision
            blob
          }
        }
        id
        booking_valuation_version {
          field_names
          id
          revision
          named_fee_formulas
          net_income_formula
          is_default
          isPlaceholder
        }
      }
      invoice_valuation_version {
        id
        revision
        formula
        isDefault
      }
      invoice_emails(order_by: { when_requested: desc }) {
        id
        when_requested
        when_acked
        when_failed
        when_succeeded
        rejection_remark
        error_remark
        invoice_revision
      }
      default_booking_valuation_version {
        field_names
        id
        revision
        is_default
        named_fee_formulas
        net_income_formula
        isPlaceholder
      }
    }
  }
`
const STREAM_INVOICES_HEAVY = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  ${FRAGMENT_INVOICE}
  ${REALTY_FIELDS_FRAGMENT}
  subscription StreamInvoicesHeavy(
    $username: String!
    $includeDeleted: Boolean!
    $where: invoice_bool_exp = {}
  ) {
    invoice(
      where: {
        _and: [
          {
            client_version: { kooptian: { username: { _eq: $username } } }
            _or: [{ deleted: { _eq: false } }, { deleted: { _eq: $includeDeleted } }]
          }
          $where
        ]
      }
    ) {
      ...InvoiceParts
      invoice_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      client_version {
        kooptian {
          prefs
        }
        ...ClientRevisionParts
      }
      invoice_activities(order_by: { happened_ts: desc }) {
        id
        realty_version {
          ...RealtyPartsVersioned
        }
        activity {
          name
          cost_cents
          details
          id
        }
        deleted_from_invoice
        happened_ts
      }
      invoice_bookings(order_by: { booking_version: { start_ts: desc } }) {
        deleted_from_invoice
        booking_version {
          id
          revision
          revision_ts
          end_ts
          start_ts
          status
          guest_first_name
          guest_last_name
          revenue_cents
          platform
          named_fees_blob {
            blob
          }
          realty_version {
            ...RealtyPartsVersioned
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
            notes
          }
          hostfully_booking_order_version {
            hostfully_lead_id
            revision
            blob
          }
        }
        id
        booking_valuation_version {
          field_names
          id
          revision
          named_fee_formulas
          net_income_formula
          is_default
          isPlaceholder
        }
      }
      invoice_valuation_version {
        id
        revision
        formula
        isDefault
      }
      invoice_emails(order_by: { when_requested: desc }) {
        id
        when_requested
        when_acked
        when_failed
        when_succeeded
        rejection_remark
        error_remark
        invoice_revision
      }
      default_booking_valuation_version {
        field_names
        id
        revision
        is_default
        named_fee_formulas
        net_income_formula
        isPlaceholder
      }
    }
  }
`
const mapToInvoices = (info: InitInvoicesHeavyQuery, alerter: Alerter) => {
  try {
    return invoicesFromKtg(be(info).invoice)
  } catch (e) {
    if (e instanceof AlertError) {
      alerter.alertAdmin(e.key, e.message, e.cause)
    }
    return invoicesFromKtg(be(info).invoice)
  }
}

export const useInvoicesHeavy = (
  deleted: "includeDeleted" | "excludeDeleted",
  where: InitInvoicesHeavyQueryVariables["where"]
): KtgResult<KooptianInvoices> => {
  const { alerter } = useAlerts()
  return useStream<InitInvoicesHeavyQuery, KooptianInvoices, InitInvoicesHeavyQueryVariables>(
    "invoices",
    INIT_INVOICES_HEAVY,
    STREAM_INVOICES_HEAVY,
    {
      reify: (info: InitInvoicesHeavyQuery, kooptian: Kooptian) => {
        const invoices = mapToInvoices(info, alerter)
        return {
          // need to filter on doesExist because the subscription doesn't check when_begins_to_exist
          invoices: invoices.filter((i) => deleted === "includeDeleted" || doesExist(i)),
          kooptian,
        }
      },
    },
    { includeDeleted: deleted === "includeDeleted", where }
  )
}

export const useSpecificInvoicesHeavyLazy = (
  invoiceIds: readonly string[]
): LazyQueryResultTuple<InitInvoicesHeavyQuery, InitInvoicesHeavyQueryVariables> => {
  const kooptian = useKooptianMaybe()
  return useLazyQuery<InitInvoicesHeavyQuery, InitInvoicesHeavyQueryVariables>(
    INIT_INVOICES_HEAVY,
    {
      variables: {
        where: {
          id: { _in: invoiceIds },
        },
        includeDeleted: false,
        username: kooptian?.username || "",
      },
    }
  )
}
