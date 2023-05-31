import { FetchResult, gql } from "@apollo/client"
import { KtgResult, LazyResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import {
  ArchiveInvoicesMutation,
  ArchiveInvoicesMutationVariables,
  CreateInvoiceBatchMutation,
  CreateInvoiceBatchMutationVariables,
  CreateInvoiceMutation,
  CreateInvoiceMutationVariables,
  DeleteInvoicesMutation,
  DeleteInvoicesMutationVariables,
  GetInvoiceQuery,
  GetInvoiceQueryVariables,
  InitInvoiceBatchesQuery,
  InitInvoiceCountQuery,
  InitInvoiceCountQueryVariables,
  InitInvoicesHeavyQuery,
  InitInvoicesHeavyQueryVariables,
  InitInvoicesQuery,
  InvoiceBoolExp,
  UpdateInvoiceFieldsMutation,
  UpdateInvoiceFieldsMutationVariables,
  UpdateInvoiceMutation,
  UpdateInvoiceMutationVariables,
  UpdateInvoiceNonVersionedFieldsMutation,
  UpdateInvoiceNonVersionedFieldsMutationVariables,
} from "../../generated/graphql"
import { be } from "../nulls"
import Kooptian from "../../entity/kooptian"
import { invoiceFromKtg, invoicesFromKtg, invoiceStubsFromKtg } from "./transform/invoice-transform"
import BookingValuation from "../../entity/booking-valuation"
import InvoiceComposite from "../../entity/invoice-composite"
import Client from "../../entity/client"
import Arrays from "../arrays"
import JsonSafe from "../json-safe"
import { useAlerts } from "../alerts/alerts-context"
import { Alerter, AlertError } from "../alerts/alerts"
import { InvoiceValuation } from "../../entity/invoice-valuation"
import { useStream, useStreamLazy } from "./data-ops"
import ActivityComposite from "../../entity/activity-composite"
import { IS_DEV } from "../env/env"
import InvoiceStub from "../../entity/invoice-stub"
import Booking from "../../entity/booking"
import BookingComposite from "../../entity/booking-composite"
import moment, { Moment } from "moment"

Arrays.extend()

const INIT_INVOICE_BATCHES = gql`
  query InitInvoiceBatches($username: String!) {
    invoice(
      distinct_on: [date]
      where: {
        deleted: { _eq: false }
        reportable: { _eq: true }
        client_version: { kooptian: { username: { _eq: $username } } }
        intended_start_of_bookings: { _is_null: false }
        intended_end_of_bookings: { _is_null: false }
      }
    ) {
      date
      intended_start_of_bookings
      intended_end_of_bookings
    }
  }
`

const STREAM_INVOICE_BATCHES = gql`
  subscription StreamInvoiceBatches($username: String!) {
    invoice(
      distinct_on: [date]
      where: {
        deleted: { _eq: false }
        reportable: { _eq: true }
        client_version: { kooptian: { username: { _eq: $username } } }
        intended_start_of_bookings: { _is_null: false }
        intended_end_of_bookings: { _is_null: false }
      }
    ) {
      date
      intended_start_of_bookings
      intended_end_of_bookings
    }
  }
`

const INIT_INVOICE_COUNT = gql`
  query InitInvoiceCount($username: String!, $where: invoice_bool_exp = {}) {
    invoice_aggregate(
      where: {
        _and: [
          { default_booking_valuation_version: { kooptian: { username: { _eq: $username } } } }
          $where
        ]
      }
    ) {
      aggregate {
        count
      }
    }
  }
`
const STREAM_INVOICE_COUNT = gql`
  subscription StreamInvoiceCount($username: String!, $where: invoice_bool_exp = {}) {
    invoice_aggregate(
      where: {
        _and: [
          { default_booking_valuation_version: { kooptian: { username: { _eq: $username } } } }
          $where
        ]
      }
    ) {
      aggregate {
        count
      }
    }
  }
`

const INIT_INVOICES = gql`
  query InitInvoices($username: String!, $where: invoice_bool_exp = {}) {
    invoice(
      where: { _and: [{ client_version: { kooptian: { username: { _eq: $username } } } }, $where] }
    ) {
      name
      archived
      reportable
      deleted
      id
      date
      intended_start_of_bookings
      intended_end_of_bookings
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
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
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

const STREAM_INVOICES = gql`
  subscription StreamInvoices($username: String!, $where: invoice_bool_exp = {}) {
    invoice(
      where: { _and: [{ client_version: { kooptian: { username: { _eq: $username } } } }, $where] }
    ) {
      name
      archived
      reportable
      deleted
      id
      date
      intended_start_of_bookings
      intended_end_of_bookings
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
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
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

const INIT_INVOICES_HEAVY = gql`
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
      name
      archived
      reportable
      deleted
      id
      date
      intended_start_of_bookings
      intended_end_of_bookings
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
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_activities {
        id
        realty_version {
          address
          name
          time_zone_id
          id
          revision
          cleaningFeeCents
          archived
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
      invoice_bookings {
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
          named_fees_blob {
            blob
          }
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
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
      name
      archived
      reportable
      deleted
      id
      date
      intended_start_of_bookings
      intended_end_of_bookings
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
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_activities {
        id
        realty_version {
          address
          name
          time_zone_id
          id
          revision
          cleaningFeeCents
          archived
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
      invoice_bookings {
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
          named_fees_blob {
            blob
          }
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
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

const QUERY_ONE = gql`
  query GetInvoice($username: String!, $id: uuid!) {
    invoice(
      where: { client_version: { kooptian: { username: { _eq: $username } } }, id: { _eq: $id } }
    ) {
      name
      archived
      reportable
      deleted
      id
      date
      intended_start_of_bookings
      intended_end_of_bookings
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
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_activities {
        id
        realty_version {
          address
          name
          time_zone_id
          id
          revision
          cleaningFeeCents
          archived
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
      invoice_bookings {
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
          named_fees_blob {
            blob
          }
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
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

const SUBSCRIBE_ONE = gql`
  subscription StreamInvoice($username: String!, $id: uuid!) {
    invoice(
      where: { client_version: { kooptian: { username: { _eq: $username } } }, id: { _eq: $id } }
    ) {
      name
      archived
      reportable
      deleted
      id
      date
      intended_start_of_bookings
      intended_end_of_bookings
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
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_activities {
        id
        realty_version {
          address
          name
          time_zone_id
          id
          revision
          cleaningFeeCents
          archived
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
      invoice_bookings {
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
          named_fees_blob {
            blob
          }
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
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

const CREATE_ONE = gql`
  mutation CreateInvoice(
    $clientId: uuid!
    $name: String!
    $invoice_valuation_id: uuid!
    $default_booking_valuation_id: uuid!
    $bookings: [invoice_booking_insert_input!]!
    $intended_start_of_bookings: timestamptz!
    $intended_end_of_bookings: timestamptz!
  ) {
    insert_invoice(
      objects: {
        client_id: $clientId
        name: $name
        invoice_valuation_id: $invoice_valuation_id
        default_booking_valuation_id: $default_booking_valuation_id
        invoice_bookings: { data: $bookings }
        intended_start_of_bookings: $intended_start_of_bookings
        intended_end_of_bookings: $intended_end_of_bookings
      }
    ) {
      returning {
        name
        archived
        reportable
        deleted
        id
        date
        intended_start_of_bookings
        intended_end_of_bookings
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
          email
          first_name
          last_name
          mailing_address
          phone_number
          management_rate
          id
          revision
        }
        invoice_activities {
          id
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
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
        invoice_bookings {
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
            named_fees_blob {
              blob
            }
            realty_version {
              address
              name
              time_zone_id
              id
              revision
              cleaningFeeCents
              archived
            }
            hostfully_booking_lead_version {
              hostfully_id
              revision
              status: blob(path: "status")
              firstName: blob(path: "firstName")
              lastName: blob(path: "lastName")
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
  }
`

const UPDATE_INVOICE_FIELDS = gql`
  mutation UpdateInvoiceFields(
    $invoiceDeleted: Boolean
    $invoiceName: String
    $invoiceArchived: Boolean
    $invoiceReportable: Boolean
    $invoiceId: uuid!
    $invoiceValuationId: uuid!
  ) {
    update_invoice(
      where: { id: { _eq: $invoiceId } }
      _set: {
        name: $invoiceName
        archived: $invoiceArchived
        reportable: $invoiceReportable
        invoice_valuation_id: $invoiceValuationId
        deleted: $invoiceDeleted
      }
    ) {
      affected_rows
    }
  }
`

const UPDATE_INVOICE_NON_VERSIONED_FIELDS = gql`
  mutation UpdateInvoiceNonVersionedFields($invoiceId: uuid!, $whenLastViewed: timestamptz!) {
    insert_invoice_no_revision_one(
      object: { invoice_id: $invoiceId, when_last_viewed: $whenLastViewed }
      on_conflict: { constraint: invoice_no_revision_pkey, update_columns: when_last_viewed }
    ) {
      when_last_viewed
    }
  }
`

const UPDATE_INVOICE = gql`
  mutation UpdateInvoice(
    $bookings: [invoice_booking_insert_input!]!
    $activities: [invoice_activity_insert_input!]!
    $invoiceDeleted: Boolean
    $invoiceName: String
    $invoiceArchived: Boolean
    $invoiceReportable: Boolean
    $invoiceId: uuid!
    $invoiceValuationId: uuid!
  ) {
    insert_invoice_booking(
      objects: $bookings
      on_conflict: {
        constraint: invoice_booking_invoice_id_booking_id_key
        update_columns: [deleted_from_invoice, booking_valuation_id]
      }
    ) {
      affected_rows
    }
    insert_invoice_activity(
      objects: $activities
      on_conflict: {
        constraint: invoice_activity_pkey
        update_columns: [deleted_from_invoice, happened_ts, activity_id, activity_revision]
      }
    ) {
      affected_rows
    }
    update_invoice(
      where: { id: { _eq: $invoiceId } }
      _set: {
        name: $invoiceName
        archived: $invoiceArchived
        reportable: $invoiceReportable
        invoice_valuation_id: $invoiceValuationId
        deleted: $invoiceDeleted
      }
    ) {
      affected_rows
    }
  }
`

const CREATE_BATCH = gql`
  mutation CreateInvoiceBatch($invoices: [invoice_insert_input!]!) {
    insert_invoice(objects: $invoices) {
      affected_rows
    }
  }
`

const ARCHIVE_BATCH = gql`
  mutation ArchiveInvoices($_in: [uuid!]!, $invoiceReportable: Boolean!) {
    update_invoice(
      where: { id: { _in: $_in } }
      _set: { archived: true, reportable: $invoiceReportable }
    ) {
      affected_rows
    }
  }
`

const DELETE_BATCH = gql`
  mutation DeleteInvoices($_in: [uuid!]!) {
    update_invoice(where: { id: { _in: $_in } }, _set: { deleted: true }) {
      affected_rows
    }
  }
`

export type KooptianInvoiceStubs = {
  readonly kooptian: Kooptian
  readonly invoices: ReadonlyArray<InvoiceStub>
}

export type KooptianInvoices = {
  readonly kooptian: Kooptian
  readonly invoices: ReadonlyArray<InvoiceComposite>
}

const computeActivityState = (
  prev: InvoiceComposite,
  next: InvoiceComposite
): readonly {
  activity_id: string
  invoice_id: string
  deleted_from_invoice: boolean
  happened_ts: number
  realty_id: string
  id: string
}[] => {
  if (prev.id !== next.id) {
    throw new Error(`invoices have different ids: ${prev.id}, ${next.id}`)
  }
  const getUniquenessKey = (a: ActivityComposite) => `${a.invoiceActivityId}`
  const nextIds = new Set<string>(next.activities.map(getUniquenessKey))
  const nuked = prev.activities
    .filter((a) => !nextIds.has(getUniquenessKey(a)))
    .map((a) => ({
      id: a.invoiceActivityId,
      activity_id: a.id,
      invoice_id: prev.id,
      deleted_from_invoice: true,
      happened_ts: a.happenedTs,
      realty_id: a.realty.id,
    }))
  const addedOrUpdated = next.activities.map((b) => ({
    id: b.invoiceActivityId,
    activity_id: b.id,
    invoice_id: prev.id,
    deleted_from_invoice: false,
    happened_ts: b.happenedTs,
    realty_id: b.realty.id,
  }))
  console.log("activities update:", { prev, next, nuked, addedOrUpdated })
  return nuked.concat(addedOrUpdated)
}

const computeBookingState = (
  prev: InvoiceComposite,
  next: InvoiceComposite
): readonly {
  booking_id: string
  invoice_id: string
  deleted_from_invoice: boolean
  booking_valuation_id: string
}[] => {
  if (prev.id !== next.id) {
    throw new Error(`invoices have different ids: ${prev.id}, ${next.id}`)
  }
  const nextIds = new Set<string>(next.bookings.map((b) => b.id))
  console.log("prev:", prev, "next:", next)
  const nuked = prev.bookings
    .filter((b) => !nextIds.has(b.id))
    .map((b) => ({
      booking_id: b.id,
      invoice_id: prev.id,
      deleted_from_invoice: true,
      booking_valuation_id: b.valuation.id,
    }))
  const addedOrUpdated = next.bookings.map((b) => ({
    booking_id: b.id,
    invoice_id: prev.id,
    deleted_from_invoice: false,
    booking_valuation_id: b.valuation.id,
  }))
  console.log("deleted:", nuked, "added or updated:", addedOrUpdated)
  return nuked.concat(addedOrUpdated)
}

export const useArchiveInvoices = (): ((
  invoices: readonly InvoiceStub[],
  reportable: "reportable" | "unreportable"
) => Promise<void>) => {
  const { ktg, kooptian } = useAuth()
  return async (invoices, reportable) => {
    if (!ktg || !kooptian) {
      throw new Error("Kooptian was not logged in but somehow able to try to archive invoices")
    }
    const update = await ktg.mutate<ArchiveInvoicesMutation, ArchiveInvoicesMutationVariables>({
      mutation: ARCHIVE_BATCH,
      variables: {
        _in: invoices.map((i) => i.id),
        invoiceReportable: reportable !== "unreportable",
      },
      optimisticResponse: () => {
        return {
          update_invoice: {
            affected_rows: invoices.length,
          },
        }
      },
    })
    const { errors } = update
    if (errors && errors.length) {
      throw errors
    }
  }
}

export const useDeleteInvoices = (): ((invoices: readonly InvoiceStub[]) => Promise<void>) => {
  const { ktg, kooptian } = useAuth()
  return async (invoices) => {
    if (!ktg || !kooptian) {
      throw new Error("Kooptian was not logged in but somehow able to try to archive invoices")
    }
    const update = await ktg.mutate<DeleteInvoicesMutation, DeleteInvoicesMutationVariables>({
      mutation: DELETE_BATCH,
      variables: { _in: invoices.map((i) => i.id) },
      optimisticResponse: () => {
        return {
          update_invoice: {
            affected_rows: invoices.length,
          },
        }
      },
    })
    const { errors } = update
    if (errors && errors.length) {
      throw errors
    }
  }
}

export const useUpdateInvoiceFields = (): ((
  invoiceOld: InvoiceStub,
  invoiceNew: InvoiceStub
) => Promise<InvoiceStub>) => {
  const { ktg, kooptian } = useAuth()
  return async (old, updated) => {
    if (!ktg || !kooptian) {
      throw new Error("Kooptian was not logged in but somehow was able to try to upsert bookings")
    }
    if (old.id !== updated.id) {
      throw new Error(`attempted to change the id of invoice ${old.id} to ${updated.id}`)
    }
    if (old.client !== updated.client) {
      throw new Error(`attempted to change invoice ${old.id}'s client`)
    }
    const {
      archived: invoiceArchived,
      name: invoiceName,
      valuation: { id: invoiceValuationId },
      deleted: invoiceDeleted,
      reportable: invoiceReportable,
    } = updated
    if (
      invoiceArchived === old.archived &&
      invoiceName === old.name &&
      invoiceValuationId === old.valuation.id &&
      invoiceDeleted === old.deleted &&
      invoiceReportable === old.reportable
    ) {
      console.log("not updating invoice because nothing substantively changed")
      return updated
    }
    let update: FetchResult<UpdateInvoiceFieldsMutation>
    try {
      console.log(`updating state of invoice ${old.id} to`, {
        invoiceName,
        invoiceArchived,
        invoiceDeleted,
        invoiceReportable,
      })
      update = await ktg.mutate<UpdateInvoiceFieldsMutation, UpdateInvoiceFieldsMutationVariables>({
        mutation: UPDATE_INVOICE_FIELDS,
        variables: {
          invoiceName,
          invoiceArchived,
          invoiceDeleted,
          invoiceReportable,
          invoiceId: old.id,
          invoiceValuationId: updated.valuation.id,
        },
        refetchQueries: [
          {
            query: QUERY_ONE,
            variables: {
              username: kooptian.username,
              id: updated.id,
            },
          },
        ],
        awaitRefetchQueries: true,
      })
    } catch (e) {
      console.log("from useUpdateInvoiceFields: error attempting to upsert invoices:", { e })
      throw e
    }
    const { errors } = update
    if (errors && errors.length) {
      errors.forEach((error) => {
        console.error("error upserting invoice:", error)
      })
      throw new Error("could not upsert invoice: " + JsonSafe.stringify(errors))
    }
    return updated
  }
}

export const useUpdateInvoiceNonVersioned = (): ((
  invoice: InvoiceComposite,
  fields: { whenLastViewed: Moment }
) => Promise<void>) => {
  const { ktg, kooptian } = useAuth()
  const { alerter } = useAlerts()
  return async (invoice, fields) => {
    if (!ktg || !kooptian) {
      throw new Error("Kooptian was not logged in but somehow was able to try to upsert bookings")
    }
    const { whenLastViewed } = fields
    try {
      const updateNonVersioned = await ktg.mutate<
        UpdateInvoiceNonVersionedFieldsMutation,
        UpdateInvoiceNonVersionedFieldsMutationVariables
      >({
        mutation: UPDATE_INVOICE_NON_VERSIONED_FIELDS,
        variables: {
          invoiceId: invoice.id,
          whenLastViewed: whenLastViewed.toDate(),
        },
      })
      const { errors } = updateNonVersioned
      if (updateNonVersioned.errors) {
        // as of this writing, the non-versioned fields are non-critical; if they fail to update,
        // we'll just log the error and continue
        console.error("error updating invoice non-versioned fields:", { errors, invoice, fields })
        alerter.alertAdmin(
          "error updating invoice non-versioned fields",
          `invoice id was ${invoice.id}`,
          {
            errors,
            fields,
            invoice,
          }
        )
      }
    } catch (e) {
      console.error("from useUpdateInvoice: error updating non-versioned fields:", { e })
    }
  }
}

export const useUpdateInvoice = (): ((
  invoiceOld: InvoiceComposite,
  invoiceNew: InvoiceComposite
) => Promise<InvoiceComposite>) => {
  const { ktg, kooptian } = useAuth()
  return async (old, updated) => {
    if (!ktg || !kooptian) {
      throw new Error("Kooptian was not logged in but somehow was able to try to upsert bookings")
    }
    if (old.id !== updated.id) {
      throw new Error(`attempted to change the id of invoice ${old.id} to ${updated.id}`)
    }
    if (old.client !== updated.client) {
      throw new Error(`attempted to change invoice ${old.id}'s client`)
    }
    const oldJson = JsonSafe.stringify(old)
    const newJson = JsonSafe.stringify(updated)
    if (oldJson !== undefined && newJson !== undefined && oldJson === newJson) {
      console.log("not updating invoice's versioned fields because nothing changed whatsoever")
      return updated
    }

    const {
      archived: invoiceArchived,
      name: invoiceName,
      valuation: { id: invoiceValuationId },
      deleted: invoiceDeleted,
      reportable: invoiceReportable,
    } = updated
    const bookings = computeBookingState(old, updated)
    const activities = computeActivityState(old, updated).map((a) => ({
      ...a,
      happened_ts: new Date(a.happened_ts).toUTCString(),
    }))
    if (
      invoiceArchived === old.archived &&
      invoiceName === old.name &&
      invoiceValuationId === old.valuation.id &&
      invoiceDeleted === old.deleted &&
      invoiceReportable === old.reportable &&
      bookings.length === 0 &&
      activities.length === 0
    ) {
      console.log("not updating invoice's versioned fields because nothing substantively changed")
      return updated
    }
    let update: FetchResult<UpdateInvoiceMutation>
    try {
      console.log(`updating bookings of invoice ${old.id} to`, {
        bookings,
      })
      console.log(`updating activities of invoice ${old.id} to`, activities)
      console.log(`updating state of invoice ${old.id} to`, {
        invoiceName,
        invoiceArchived,
        invoiceDeleted,
        invoiceReportable,
      })
      update = await ktg.mutate<UpdateInvoiceMutation, UpdateInvoiceMutationVariables>({
        mutation: UPDATE_INVOICE,
        variables: {
          bookings,
          activities,
          invoiceName,
          invoiceArchived,
          invoiceDeleted,
          invoiceReportable,
          invoiceId: old.id,
          invoiceValuationId: updated.valuation.id,
        },
        refetchQueries: [
          {
            query: QUERY_ONE,
            variables: {
              username: kooptian.username,
              id: updated.id,
            },
          },
        ],
        awaitRefetchQueries: true,
      })
    } catch (e) {
      console.log("from useUpdateInvoice: error attempting to upsert invoices:", { e })
      throw e
    }
    const { errors } = update
    if (errors && errors.length) {
      errors.forEach((error) => {
        console.error("error upserting invoice:", error)
      })
      throw new Error("could not upsert invoice: " + JsonSafe.stringify(errors))
    }
    return updated
  }
}

export const useCreateInvoiceBatch = (): ((
  invoices: readonly InvoiceComposite[],
  valuation: InvoiceValuation,
  defaultBookingValuation: BookingValuation
) => Promise<readonly InvoiceComposite[]>) => {
  const { ktg } = useAuth()
  return async (invoices, valuation, defaultBookingValuation) => {
    if (!ktg) {
      throw new Error(
        "Kooptian, having not been fully signed in, was prematurely invited to create invoice"
      )
    }
    const variables: CreateInvoiceBatchMutationVariables = {
      invoices: invoices.map((invoice) => {
        return {
          id: invoice.id,
          client_id: invoice.client.id,
          name: invoice.name,
          invoice_valuation_id: valuation.id,
          default_booking_valuation_id: defaultBookingValuation.id,
          intended_start_of_bookings: invoice.intendedStartOfBookings?.toISOString(),
          intended_end_of_bookings: invoice.intendedEndOfBookings?.toISOString(),
          invoice_bookings: {
            data: invoice.bookings.map((booking) => {
              return {
                booking_id: booking.id,
                booking_valuation_id: booking.valuation.id,
              }
            }),
          },
          invoice_activities: {
            data: invoice.activities.map((activity) => {
              return {
                activity_id: activity.id,
                happened_ts: activity.happenedTs,
                realty_id: activity.realty.id,
              }
            }),
          },
        }
      }),
    }
    console.log(`creating ${invoices.length} invoices`)
    if (IS_DEV) {
      console.log("gql variables:", variables)
    }
    const { data, errors } = await ktg.mutate<
      CreateInvoiceBatchMutation,
      CreateInvoiceBatchMutationVariables
    >({
      mutation: CREATE_BATCH,
      variables,
    })
    if (errors && errors.length) {
      errors.forEach((error) => {
        console.error("error creating invoice:", error)
      })
      throw new Error("could not create invoice: " + JsonSafe.stringify(errors))
    }
    const result = data?.insert_invoice?.affected_rows
    if (result === 0 && invoices.length > 0) {
      console.error(`tried to create ${invoices.length} invoice(s) but created ${result} instead`)
    }
    return invoices
  }
}

export const useCreateInvoice = (): ((
  name: string,
  client: Client,
  valuation: InvoiceValuation,
  defaultBookingValuation: BookingValuation,
  intendedBookingRange: { start: Moment; end: Moment },
  bookings: readonly (Booking | BookingComposite)[]
) => Promise<InvoiceComposite>) => {
  const { ktg } = useAuth()
  const { alerter } = useAlerts()
  return async (
    name,
    client,
    valuation,
    defaultBookingValuation,
    intendedBookingRange,
    bookings
  ) => {
    if (!ktg) {
      throw new Error(
        "Kooptian, having not been fully signed in, was prematurely invited to create invoice"
      )
    }
    const variables: CreateInvoiceMutationVariables = {
      name,
      clientId: client.id,
      invoice_valuation_id: valuation.id,
      default_booking_valuation_id: defaultBookingValuation.id,
      bookings: bookings.map((b) => ({ booking_id: b.id })),
      intended_start_of_bookings: intendedBookingRange.start.toISOString(),
      intended_end_of_bookings: intendedBookingRange.end.toISOString(),
    }
    console.log(`creating invoice ${name} for client ${client.name}, variables`, variables)
    const { data, errors } = await ktg.mutate<
      CreateInvoiceMutation,
      CreateInvoiceMutationVariables
    >({
      mutation: CREATE_ONE,
      variables,
    })
    if (errors && errors.length) {
      errors.forEach((error) => {
        console.error("error creating invoice:", error)
      })
      throw new Error("could not create invoice: " + JsonSafe.stringify(errors))
    }
    const result = data?.insert_invoice?.returning.first()
    if (!result) {
      throw new Error("tried to create invoice but no result was returned")
    }
    try {
      return invoiceFromKtg(result, "validate")
    } catch (e) {
      if (e instanceof AlertError) {
        alerter.alertAdmin(e.key, e.message, e.cause)
      }
      return invoiceFromKtg(result, "skipValidation")
    }
  }
}

const mapToInvoice = (info: GetInvoiceQuery, alerter: Alerter) => {
  try {
    return invoiceFromKtg(be(info).invoice[0], "validate")
  } catch (e) {
    if (e instanceof AlertError) {
      alerter.alertAdmin(e.key, e.message, e.cause)
    }
    return invoiceFromKtg(be(info).invoice[0], "skipValidation")
  }
}

const mapToInvoiceStubs = (info: InitInvoicesQuery, alerter: Alerter) => {
  try {
    return invoiceStubsFromKtg(be(info).invoice)
  } catch (e) {
    if (e instanceof AlertError) {
      alerter.alertAdmin(e.key, e.message, e.cause)
    }
    return invoiceStubsFromKtg(be(info).invoice)
  }
}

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

export const useInvoice = (invoiceId: string): KtgResult<InvoiceComposite> => {
  const { alerter } = useAlerts()
  return useStream<GetInvoiceQuery, InvoiceComposite, GetInvoiceQueryVariables>(
    `invoice-${invoiceId}`,
    QUERY_ONE,
    SUBSCRIBE_ONE,
    (info: GetInvoiceQuery) => mapToInvoice(info, alerter),
    { id: invoiceId }
  )
}

export const useInvoiceLazy = (invoiceId: string): LazyResult<InvoiceComposite> => {
  const { alerter } = useAlerts()
  return useStreamLazy<GetInvoiceQuery, InvoiceComposite, GetInvoiceQueryVariables>(
    `invoice-${invoiceId}`,
    QUERY_ONE,
    SUBSCRIBE_ONE,
    (info: GetInvoiceQuery) => mapToInvoice(info, alerter),
    { id: invoiceId }
  )
}

/** Returns the number of invoices that have been viewed at least once.
 * Used for onboarding and paywall purposes, thus *ignores* deletion status. */
export const useInvoiceViewCount = () => {
  return useInvoiceCount({
    where: {
      invoice_no_revision: {
        when_last_viewed: {
          _is_null: false,
        },
      },
    },
  })
}

export type InvoiceBatch = {
  readonly createdAt: Moment
  readonly start: Moment
  readonly end: Moment
}

/** Returns all reportable batches. */
export const useInvoiceBatches = (): KtgResult<readonly InvoiceBatch[]> => {
  return useStream<InitInvoiceBatchesQuery, readonly InvoiceBatch[]>(
    "invoice-batches",
    INIT_INVOICE_BATCHES,
    STREAM_INVOICE_BATCHES,
    (info: InitInvoiceBatchesQuery) =>
      info.invoice.map((i) => ({
        createdAt: moment(i.date),
        start: moment(i.intended_start_of_bookings),
        end: moment(i.intended_end_of_bookings),
      })),
    {}
  )
}

/** Returns the number of invoices that have been created. Used for onboarding and paywall purposes,
 * thus *ignores* deletion status unless you specify a deletion filter yourself. */
export const useInvoiceCount = ({
  where,
}: {
  where: InitInvoiceCountQueryVariables["where"]
}): KtgResult<number> => {
  return useStream<InitInvoiceCountQuery, number, InitInvoiceCountQueryVariables>(
    "invoice-count",
    INIT_INVOICE_COUNT,
    STREAM_INVOICE_COUNT,
    (info: InitInvoiceCountQuery) => info.invoice_aggregate.aggregate?.count || 0,
    { where }
  )
}

export const useInvoicesOfClient = (
  clientId: string,
  includeDeleted?: "includeDeleted"
): KtgResult<KooptianInvoiceStubs> => {
  const { alerter } = useAlerts()
  return useStream<InitInvoicesQuery, KooptianInvoiceStubs, { where: InvoiceBoolExp }>(
    "invoices",
    INIT_INVOICES,
    STREAM_INVOICES,
    (info: InitInvoicesQuery, kooptian: Kooptian) => {
      const invoices = mapToInvoiceStubs(info, alerter)
      return {
        invoices: invoices.filter((i) => includeDeleted || !i.deleted),
        kooptian,
      }
    },
    {
      where: {
        client_id: { _eq: clientId },
        ...(includeDeleted ? {} : { deleted: { _eq: false } }),
      },
    }
  )
}

export const useInvoices = (includeDeleted?: "includeDeleted"): KtgResult<KooptianInvoiceStubs> => {
  const { alerter } = useAlerts()
  return useStream<InitInvoicesQuery, KooptianInvoiceStubs>(
    "invoices",
    INIT_INVOICES,
    STREAM_INVOICES,
    (info: InitInvoicesQuery, kooptian: Kooptian) => {
      const invoices = mapToInvoiceStubs(info, alerter)
      return {
        invoices: invoices.filter((i) => includeDeleted || !i.deleted),
        kooptian,
      }
    }
  )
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
    (info: InitInvoicesHeavyQuery, kooptian: Kooptian) => {
      const invoices = mapToInvoices(info, alerter)
      return {
        invoices: invoices.filter((i) => deleted === "includeDeleted" || !i.deleted),
        kooptian,
      }
    },
    { includeDeleted: deleted === "includeDeleted" }
  )
}
