import { FetchResult, gql } from "@apollo/client"
import ActivityBase from "../../entity/activity-base"
import { activityCompositeFromKtg, activityTemplateFromKtg } from "./transform/activity-transform"
import {
  InitInvoicesStubsActivityQuery,
  InitInvoicesStubsActivityQueryVariables,
  InsertActivitiesMutation,
  useInsertActivitiesMutation,
  useUpsertInvoiceActivitiesMutation,
} from "../../generated/graphql"
import Kooptian from "../../entity/kooptian"
import moment, { Moment } from "moment/moment"
import { useOneQuery, useStream } from "./data-ops"
import InvoiceStubActivities, {
  InvoiceStubActivitiesMeta,
} from "../../entity/invoice-stub-activities"
import { be } from "../nulls"
import { clientFromKtg } from "./transform/client-transform"
import { CLIENT_FIELDS_FRAGMENT } from "./client-ops"
import { FRAGMENT_INVOICE } from "./invoice-ops"

const INSERT_ACTIVITIES = gql`
  mutation InsertActivities($activities: [activity_insert_input!] = {}) {
    insert_activity(
      objects: $activities
      on_conflict: { constraint: activity_pkey, update_columns: [] }
    ) {
      returning {
        id
        cost_cents
        details
        name
      }
    }
  }
`

export const getOrDie = <T>(result: FetchResult<T>, whenAttemptingTo: string): NonNullable<T> => {
  if (result.errors) {
    if (result.errors.length > 1) {
      console.error(`multiple errors when attempting to ${whenAttemptingTo}:`, result.errors)
    }
    throw result.errors[0]
  }
  if (!result.data) {
    throw new Error(`no data when attempting to ${whenAttemptingTo}`)
  }
  return result.data
}

export type ActivityInput = Omit<ActivityBase, "kind" | "meta" | "blob" | "missing">

export const useEnsureActivitiesCreated = (): ((
  values: readonly ActivityInput[],
  kooptian: Kooptian
) => Promise<readonly ActivityBase[]>) => {
  const [update] = useInsertActivitiesMutation()
  return async (activitiesFe, kooptian) => {
    const activities = activitiesFe.map((value) => {
      const { name, details, costCents, id } = value
      return {
        name,
        details,
        cost_cents: costCents,
        id,
        kooptian_id: kooptian.id,
      }
    })
    const maybe: FetchResult<InsertActivitiesMutation> = await update({
      mutation: INSERT_ACTIVITIES,
      variables: { activities },
    })
    const result = getOrDie(maybe, "insert activities")
    if (!result.insert_activity) {
      throw new Error("no insertion result when attempting to insert activities")
    }
    return result.insert_activity.returning.map(activityTemplateFromKtg)
  }
}

const UPSERT_INVOICE_ACTIVITIES = gql`
  mutation UpsertInvoiceActivities($activities: [invoice_activity_insert_input!] = {}) {
    insert_invoice_activity(
      objects: $activities
      on_conflict: {
        constraint: invoice_activity_pkey
        update_columns: [deleted_from_invoice, happened_ts, activity_id, activity_revision]
      }
    ) {
      affected_rows
    }
  }
`

export type InvoiceActivityInput = {
  activityId: string
  invoiceId: string
  realtyId: string
  happenedTs: Moment
}

export const useUpsertInvoiceActivities = (
  fromCsv: "FROM_CSV" | "NOT_FROM_CSV"
): ((values: readonly InvoiceActivityInput[]) => Promise<number>) => {
  const [update] = useUpsertInvoiceActivitiesMutation()
  return async (activities) => {
    const maybe = await update({
      mutation: UPSERT_INVOICE_ACTIVITIES,
      variables: {
        activities: activities.map(({ activityId, invoiceId, realtyId, happenedTs }) => ({
          activity_id: activityId,
          invoice_id: invoiceId,
          realty_id: realtyId,
          happened_ts: happenedTs.toISOString(),
          deleted_from_invoice: false,
          from_csv_upload: fromCsv === "FROM_CSV",
        })),
      },
    })
    const result = getOrDie(maybe, "upsert invoice activities")
    if (!result.insert_invoice_activity) {
      throw new Error("no result when attempting to upsert invoice activities")
    }
    return result.insert_invoice_activity.affected_rows
  }
}

const QUERY_INVOICE_STUBS_ACTIVITY = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  ${FRAGMENT_INVOICE}
  query InitInvoicesStubsActivity($username: String!, $where: invoice_bool_exp = {}) {
    invoice(
      where: { _and: [{ client_version: { kooptian: { username: { _eq: $username } } } }, $where] }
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
    }
  }
`

const STREAM_INVOICE_STUBS_ACTIVITY = gql`
  ${CLIENT_FIELDS_FRAGMENT}
  ${FRAGMENT_INVOICE}
  subscription StreamInvoicesStubsActivity($username: String!, $where: invoice_bool_exp = {}) {
    invoice(
      where: { _and: [{ client_version: { kooptian: { username: { _eq: $username } } } }, $where] }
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
    }
  }
`

function mapToInvoiceStubsActivities(
  data: InitInvoicesStubsActivityQuery
): readonly InvoiceStubActivities[] {
  return data.invoice.map((invoice) => ({
    kind: "invoiceStubActivities",
    meta: InvoiceStubActivitiesMeta.create(),
    activities: invoice.invoice_activities.map((a) =>
      activityCompositeFromKtg(
        a.id,
        { ...a.activity, happened_ts: Date.parse(a.happened_ts) },
        be(a.realty_version, "how is a realty not associated with an invoice activity in the DB?")
      )
    ),
    realtyId: invoice.realty_id,
    client: clientFromKtg(
      be(invoice.client_version, "how does an invoice not have a client in the DB?")
    ),
    intendedStartOfBookings: moment(invoice.intended_start_of_bookings),
    intendedEndOfBookings: moment(invoice.intended_end_of_bookings),
    whenBeginsToExist: invoice.when_begins_to_exist,
    ...invoice,
    invoiceNumber: invoice.invoice_number,
  }))
}

export const useInvoiceStubsActivities = () => {
  return useStream<
    InitInvoicesStubsActivityQuery,
    readonly InvoiceStubActivities[],
    InitInvoicesStubsActivityQueryVariables
  >(
    "invoice_stubs_activities",
    QUERY_INVOICE_STUBS_ACTIVITY,
    STREAM_INVOICE_STUBS_ACTIVITY,
    { reify: mapToInvoiceStubsActivities },
    { where: { deleted: { _eq: false }, archived: { _eq: false } } }
  )
}
