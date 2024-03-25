import { useAuth } from "../auth/auth-context"
import uuid4 from "../uuid4"
import { useMutation } from "@apollo/client"
import {
  InitInvoiceEmailRequestCountQuery,
  InsertInvoiceEmailMutation,
  InsertInvoiceEmailMutationVariables,
  InsertInvoiceEmailBatchMutation,
  InsertInvoiceEmailBatchMutationVariables,
  UpdateInvoiceEmailFailureAlertedTsMutation,
  UpdateInvoiceEmailFailureAlertedTsMutationVariables,
  UpdateInvoiceEmailFailureNoticedTsMutation,
  UpdateInvoiceEmailFailureNoticedTsMutationVariables,
  InvoiceEmailInsertInput,
} from "../../generated/graphql"
import JsonSafe from "../json-safe"
import gql from "graphql-tag"
import InvoiceComposite from "../../entity/invoice-composite"
import { InvoicePdf, toInvoicePdf } from "../pdf/pdf"
import { NamedKtgResult } from "../ktg/ktg"
import { useStream } from "./data-ops"
import { BlobStorage } from "./blob-storage-ops"
import { useAlerts } from "../alerts/alerts-context"
import { Moment } from "moment"
import { useDefaultInvoiceCurrency } from "./i18n-ops"

const INIT_EMAIL_REQUEST_COUNT = gql`
  query InitInvoiceEmailRequestCount($username: String!) {
    invoice_email_aggregate(
      where: {
        when_requested: { _is_null: false }
        invoice: { client_version: { kooptian: { username: { _eq: $username } } } }
      }
    ) {
      aggregate {
        count
      }
    }
  }
`

const STREAM_EMAIL_REQUEST_COUNT = gql`
  subscription StreamInvoiceEmailRequestCount($username: String!) {
    invoice_email_aggregate(
      where: {
        when_requested: { _is_null: false }
        invoice: { client_version: { kooptian: { username: { _eq: $username } } } }
      }
    ) {
      aggregate {
        count
      }
    }
  }
`

const INSERT_INVOICE_EMAILS_REQUEST = gql`
  mutation InsertInvoiceEmailBatch($emails: [invoice_email_insert_input!]!) {
    insert_invoice_email(objects: $emails) {
      affected_rows
    }
  }
`

const INSERT_INVOICE_EMAIL_REQUEST = gql`
  mutation InsertInvoiceEmail(
    $id: uuid!
    $batchId: uuid!
    $invoiceId: uuid!
    $invoiceRevision: Int!
    $pdfSpec: jsonb!
  ) {
    insert_invoice_email_one(
      object: {
        id: $id
        batch_id: $batchId
        invoice_id: $invoiceId
        invoice_revision: $invoiceRevision
        pdf_spec: $pdfSpec
      }
    ) {
      id
      when_requested
      when_acked
      when_failed
      when_succeeded
      when_failure_alerted
      when_failure_noticed
      rejection_remark
      error_remark
      invoice_revision
    }
  }
`

const UPDATE_INVOICE_EMAIL_REQUEST_FAILURE_ALERTED_TS = gql`
  mutation UpdateInvoiceEmailFailureAlertedTs($id: uuid!, $when_failure_alerted: timestamptz!) {
    update_invoice_email(
      where: { id: { _eq: $id } }
      _set: { when_failure_alerted: $when_failure_alerted }
    ) {
      affected_rows
    }
  }
`

const UPDATE_INVOICE_EMAIL_REQUEST_FAILURE_NOTICED_TS = gql`
  mutation UpdateInvoiceEmailFailureNoticedTs($id: uuid!, $when_failure_noticed: timestamptz!) {
    update_invoice_email(
      where: { id: { _eq: $id } }
      _set: { when_failure_noticed: $when_failure_noticed }
    ) {
      affected_rows
    }
  }
`

export const useUpdateInvoiceEmailFailureAlerted = (): (({
  emailId,
  whenFailureAlerted,
}: {
  emailId: string
  whenFailureAlerted: Moment
}) => Promise<void>) => {
  const { kooptian } = useAuth()
  const [update] = useMutation<
    UpdateInvoiceEmailFailureAlertedTsMutation,
    UpdateInvoiceEmailFailureAlertedTsMutationVariables
  >(UPDATE_INVOICE_EMAIL_REQUEST_FAILURE_ALERTED_TS)
  if (!kooptian) {
    return () => {
      throw new Error("not signed in")
    }
  }
  return async ({ whenFailureAlerted, emailId }) => {
    const variables: UpdateInvoiceEmailFailureAlertedTsMutationVariables = {
      id: emailId,
      when_failure_alerted: whenFailureAlerted.toISOString(),
    }
    const { errors, data } = await update({ variables })
    if (errors) {
      throw new Error(
        `error updating invoice email failure alert status: ${JsonSafe.stringify(errors)}`
      )
    }
    console.log("update_invoice_email_failure_alerted_ts executed:", { variables, data })
  }
}

export const useUpdateInvoiceEmailFailureNoticed = (): (({
  emailId,
  whenFailureNoticed,
}: {
  emailId: string
  whenFailureNoticed: Moment
}) => Promise<void>) => {
  const { kooptian } = useAuth()
  const [update] = useMutation<
    UpdateInvoiceEmailFailureNoticedTsMutation,
    UpdateInvoiceEmailFailureNoticedTsMutationVariables
  >(UPDATE_INVOICE_EMAIL_REQUEST_FAILURE_NOTICED_TS)
  if (!kooptian) {
    return () => {
      throw new Error("not signed in")
    }
  }
  return async ({ emailId, whenFailureNoticed }) => {
    const variables: UpdateInvoiceEmailFailureNoticedTsMutationVariables = {
      id: emailId,
      when_failure_noticed: whenFailureNoticed.toISOString(),
    }
    const { data, errors } = await update({ variables })
    if (errors) {
      throw new Error(
        `error updating invoice email failure observation status: ${JsonSafe.stringify(errors)}`
      )
    }
    console.log("update_invoice_email_failure_noticed_ts executed:", { variables, data })
  }
}

export const useCreateInvoiceEmails = (): ((
  invoices: readonly {
    invoice: Pick<InvoiceComposite, "id" | "revision" | "kind">
    pdfSpec: InvoicePdf
  }[]
) => Promise<void>) => {
  const { kooptian } = useAuth()
  const { data: currency } = useDefaultInvoiceCurrency()
  const batchId = uuid4()
  const [update] = useMutation<
    InsertInvoiceEmailBatchMutation,
    InsertInvoiceEmailBatchMutationVariables
  >(INSERT_INVOICE_EMAILS_REQUEST)
  if (!kooptian) {
    return () => {
      throw new Error("not signed in")
    }
  }
  if (!currency) {
    return () => {
      throw new Error("currency has not yet loaded")
    }
  }
  const kooptianId = kooptian.id
  return async (invoices) => {
    const emails: InvoiceEmailInsertInput[] = invoices.map(({ invoice, pdfSpec }) => {
      if (!invoice.revision) {
        throw new Error("invoice must have a revision to be emailed")
      }
      return {
        id: uuid4(),
        batchId,
        invoiceId: invoice.id,
        invoiceRevision: invoice.revision,
        pdfSpec,
        kooptianId,
      }
    })
    const variables: InsertInvoiceEmailBatchMutationVariables = { emails }
    console.log("insert_invoice_email_batch variables:", variables)
    const { errors } = await update({
      variables,
      optimisticResponse: {
        __typename: "mutation_root",
        insert_invoice_email: {
          affected_rows: emails.length,
        },
      },
    })
    if (errors) {
      throw new Error(`error starting refresh: ${JsonSafe.stringify(errors)}`)
    }
  }
}

export const useCreateInvoiceEmail = (): ((
  invoice: InvoiceComposite,
  blobs: BlobStorage
) => Promise<void>) => {
  const { kooptian } = useAuth()
  const { data: currency } = useDefaultInvoiceCurrency()
  const id = uuid4()
  const batchId = uuid4()
  const [update] = useMutation<InsertInvoiceEmailMutation, InsertInvoiceEmailMutationVariables>(
    INSERT_INVOICE_EMAIL_REQUEST
  )
  const { alerter } = useAlerts()
  if (!kooptian) {
    return () => {
      throw new Error("not signed in")
    }
  }
  if (!currency) {
    return () => {
      throw new Error("currency has not yet loaded")
    }
  }
  const kooptianId = kooptian.id
  return async (invoice, blobs) => {
    if (!invoice.revision) {
      throw new Error("invoice must have a revision to be emailed")
    }
    const logo = blobs.download_url
    const variables = {
      kooptianId,
      id,
      batchId,
      pdfSpec: toInvoicePdf(kooptian, invoice, alerter, currency, logo),
      invoiceId: invoice.id,
      invoiceRevision: invoice.revision,
    }
    console.log("insert_invoice_email variables:", variables)
    const { errors } = await update({
      variables: variables,
      optimisticResponse: {
        __typename: "mutation_root",
        insert_invoice_email_one: {
          id,
          when_requested: new Date().toISOString(),
          invoice_revision: invoice.revision,
        },
      },
    })
    if (errors) {
      throw new Error(`error starting refresh: ${JsonSafe.stringify(errors)}`)
    }
  }
}

export const useInvoiceEmailRequestCount = (): NamedKtgResult<number> => {
  return useStream<InitInvoiceEmailRequestCountQuery, number>(
    "invoice email request count",
    INIT_EMAIL_REQUEST_COUNT,
    STREAM_EMAIL_REQUEST_COUNT,
    {
      reify: (data) => {
        return data.invoice_email_aggregate.aggregate?.count || -1
      },
    },
    undefined
  )
}
